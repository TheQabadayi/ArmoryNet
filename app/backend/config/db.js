const fs = require('fs');
const mysql = require('mysql2/promise');
const { logDbError } = require('./logger');

function buildSslConfig() {
  if (String(process.env.DB_SSL || '').toLowerCase() === 'false') {
    return undefined;
  }
  const caPath = process.env.DB_SSL_CA || '/var/lib/mysql/ca.pem';
  const certPath = process.env.DB_SSL_CERT || '/var/lib/mysql/client-cert.pem';
  const keyPath = process.env.DB_SSL_KEY || '/var/lib/mysql/client-key.pem';

  if (fs.existsSync(caPath)) {
    const ssl = {
      ca: fs.readFileSync(caPath),
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true
    };
    if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
      ssl.cert = fs.readFileSync(certPath);
      ssl.key = fs.readFileSync(keyPath);
    }
    if (process.env.DB_SSL_SERVER_CN) {
      ssl.checkServerIdentity = (_host, cert) => {
        if (cert && cert.subject && cert.subject.CN === process.env.DB_SSL_SERVER_CN) {
          return undefined;
        }
        return new Error('MySQL server certificate CN mismatch.');
      };
    }
    return ssl;
  }
  // TODO(security): Provision CA and client certificates for mTLS in all environments.
  return { minVersion: 'TLSv1.2', rejectUnauthorized: true };
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'armorynet_app',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'armorynet',
  ssl: buildSslConfig(),
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  dateStrings: true,
  multipleStatements: false
});

pool.on('connection', (conn) => {
  conn.query('SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED');
});

async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

async function withActor(actorId, callback) {
  const conn = await pool.getConnection();
  try {
    await conn.query('SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED');
    await conn.query('SET @current_actor_id = ?', [actorId || null]);
    return await callback(conn);
  } finally {
    await conn.query('SET @current_actor_id = NULL').catch(() => {});
    conn.release();
  }
}

async function withTransaction(actorId, callback) {
  const conn = await pool.getConnection();
  try {
    await conn.query('SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED');
    await conn.query('SET @current_actor_id = ?', [actorId || null]);
    await conn.beginTransaction();
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    await conn.query('SET @current_actor_id = NULL').catch(() => {});
    conn.release();
  }
}

function mapDbError(err, req = null) {
  if (!err) return { status: 500, message: 'Beklenmeyen sunucu hatası.' };

  if (err.errno === 1062) {
    const msg = err.sqlMessage || '';
    let result;
    if (msg.includes('uq_ti_ticket_item')) {
      result = { status: 409, message: 'Aynı envanter kalemi bir talebe birden fazla kez eklenemez.' };
    } else if (msg.includes('uq_units_commander')) {
      result = { status: 409, message: 'Bu personel halihazırda başka bir birliğin komutanı olarak atanmış.' };
    } else if (msg.includes('uq_stock_depot_item_lot')) {
      result = { status: 409, message: 'Bu tesiste aynı ürün ve lot numarası ile kayıt zaten mevcut.' };
    } else if (msg.includes('uq_pers_service_no') || msg.includes('uq_soldier_service_no')) {
      result = { status: 409, message: 'Bu sicil numarası ile kayıtlı bir personel/asker zaten mevcut.' };
    } else if (msg.includes('uq_items_nsn')) {
      result = { status: 409, message: 'Bu NSN numarası ile katalog kaydı zaten mevcut.' };
    } else if (msg.includes('uq_items_model_code')) {
      result = { status: 409, message: 'Bu model kodu ile katalog kaydı zaten mevcut.' };
    } else {
      result = { status: 409, message: 'Yinelenen kayıt: Bu benzersiz değer sistemde zaten mevcut.' };
    }
    logDbError({ err, req, mappedStatus: result.status, mappedMessage: result.message });
    return result;
  }

  if (err.errno === 1451 || err.errno === 1217) {
    const msg = err.sqlMessage || '';
    const reqPath = req ? `${req.baseUrl || ''}${req.path || ''}` : '';
    const result = msg.includes('fk_units_commander') || reqPath.startsWith('/api/command/personnel')
      ? {
          status: 409,
          message: 'Bu personel bir birliğin aktif komutanı olarak atandığı için birliği değiştirilemez veya kaydı silinemez. Önce birlik komutanlığını devredin.'
        }
      : {
          status: 409,
          message: 'Bağlı kayıtlar bulunduğu için bu kayıt silinemez veya referanslanan alanı güncellenemez; pasifleştirme veya iptal kullanın.'
        };
    logDbError({ err, req, mappedStatus: result.status, mappedMessage: result.message });
    return result;
  }

  if (err.errno === 1452) {
    const msg = err.sqlMessage || '';
    if (msg.includes('fk_units_commander')) {
      return { status: 400, message: 'Birlik komutanı atanacak personel o birliğe kayıtlı olmalıdır.' };
    }
    if (msg.includes('fk_al_dispatch_comp')) {
      return { status: 400, message: 'Rezervasyon kalemi, sevkiyatın talep ve çıkış tesisi ile eşleşmelidir.' };
    }
    return { status: 400, message: 'İlişkili üst kayıt bulunamadı veya veri bütünlüğü kuralı ihlal edildi.' };
  }

  if (err.errno === 3819) {
    const msg = err.sqlMessage || '';
    if (msg.includes('ck_tck_sod')) return { status: 400, message: 'Talebi oluşturan komutan kendi talebini onaylayamaz.' };
    if (msg.includes('ck_tck_reject')) return { status: 400, message: 'Reddedilen talepler için ret gerekçesi girilmelidir.' };
    if (msg.includes('ck_ti_req') || msg.includes('ck_ti_appr')) return { status: 400, message: 'Talep miktarı sıfırdan büyük, onay miktarı talep miktarından küçük veya eşit olmalıdır.' };
    if (msg.includes('ck_item_nsn')) return { status: 400, message: 'NSN kodu tam olarak 13 rakamdan oluşmalıdır.' };
    if (msg.includes('ck_item_hazmat')) return { status: 400, message: 'AMMUNITION kategorisindeki kalemler tehlikeli madde olarak işaretlenmelidir.' };
    if (msg.includes('ck_dsp_eta')) return { status: 400, message: 'Tahmini varış zamanı planlanan çıkış zamanından sonra olmalıdır.' };
    if (msg.includes('ck_dsp_del_order')) return { status: 400, message: 'Teslimat zamanı çıkış zamanından sonra olmalıdır.' };
    if (msg.includes('ck_stock_exp')) return { status: 400, message: 'Son kullanma tarihi giriş tarihinden sonra olmalıdır.' };
    return { status: 400, message: 'Girilen veriler sistem doğrulama kurallarına uymuyor.' };
  }

  if (err.sqlState === '45000') {
    const text = err.sqlMessage || 'İş kuralı doğrulaması başarısız.';
    const status = text.toLowerCase().includes('yeterli') ? 409 : 400;
    return { status, message: text };
  }

  const fallback = { status: 500, message: 'Veritabanı işlemi tamamlanamadı. Lütfen girdilerinizi kontrol edin.' };
  logDbError({ err, req, mappedStatus: fallback.status, mappedMessage: fallback.message });
  return fallback;
}

function handleDbError(err, req, res) {
  const mapped = mapDbError(err, req);
  return res.status(mapped.status).json({ error: mapped.message });
}

async function nextDocumentNumber(conn, docType) {
  const year = new Date().getFullYear();
  await conn.execute(
    `INSERT INTO DocumentSequences (DocType, SeqYear, LastNumber) VALUES (?, ?, 0)
     ON DUPLICATE KEY UPDATE LastNumber = LastNumber`,
    [docType, year]
  );
  const [rows] = await conn.execute(
    'SELECT LastNumber FROM DocumentSequences WHERE DocType = ? AND SeqYear = ? FOR UPDATE',
    [docType, year]
  );
  const next = Number(rows[0].LastNumber) + 1;
  await conn.execute(
    'UPDATE DocumentSequences SET LastNumber = ? WHERE DocType = ? AND SeqYear = ?',
    [next, docType, year]
  );
  return `${docType}-${year}-${String(next).padStart(4, '0')}`;
}

module.exports = {
  pool,
  nextDocumentNumber,
  query,
  withActor,
  withTransaction,
  mapDbError,
  handleDbError
};
