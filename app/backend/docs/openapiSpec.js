function L(lang, tr, en) {
  return lang === 'en' ? en : tr;
}

function buildOpenApiSpec(rawLang = 'tr') {
  const lang = rawLang === 'en' ? 'en' : 'tr';

  const errorSchema = { $ref: '#/components/schemas/ErrorResponse' };
  const okSchema = {
    type: 'object',
    properties: {
      ok: { type: 'boolean', example: true }
    }
  };

  const errResp = (tr, en, example) => ({
    description: L(lang, tr, en),
    content: {
      'application/json': {
        schema: errorSchema,
        example: { error: example }
      }
    }
  });

  const stdErrors = {
    401: errResp('Oturum açılmamış veya geçersiz oturum.', 'Unauthenticated or expired session.', 'Bu işlem için oturum açmanız gerekmektedir.'),
    403: errResp('Yetkisiz rol veya birlik kapsamı.', 'Insufficient role or unit scope.', 'Yetkisiz erişim: Rolünüz bu işlem için yetkili değil.')
  };

  const idParam = (trDesc, enDesc) => ({
    name: 'id',
    in: 'path',
    required: true,
    description: L(lang, trDesc, enDesc),
    schema: { type: 'integer', minimum: 1, example: 1 }
  });

  return {
    openapi: '3.0.3',
    info: {
      title: L(lang, 'ArmoryNet REST API Dokümantasyonu', 'ArmoryNet REST API Documentation'),
      version: '2.0.0',
      description: L(
        lang,
        [
          '**ArmoryNet**, askeri birliklerin **Hava Araçları (`AIRCRAFT`)**, **Tank ve Zırhlı Araçlar (`TANK`)** ile **Mühimmat (`AMMUNITION`)** envanterini, 420+ asker kaydını, konvoy tedarik taleplerini (`SupplyTickets`) ve sevkiyatlarını (`Dispatches`) **4 operasyonel rol** ile yöneten askeri lojistik REST API platformudur.',
          '',
          '### Güvenlik & Mimari Kurallar',
          '- **Kimlik Doğrulama:** `HttpOnly`, `SameSite=Lax` oturum çerezi (`armorynet.sid` / HTTPS altında `__Host-armorynet.sid`).',
          '- **Rol Bazlı Yetkilendirme (RBAC):** `REGISTRAR`, `COMMANDER`, `SYS_GENERAL`, `DISPATCHER`.',
          '- **Fiziksel Silme Yasağı (Soft Lifecycle):** Tüm HTTP `DELETE` istekleri `405 Method Not Allowed` ile reddedilir; kayıtlar `CANCELLED`, `DISCHARGED`, `IsQuarantined` veya `ReleasedAt` ile yönetilir.',
          '- **Boşluksuz Belge Numaralama:** `SupplyTickets` (`TCK-YYYY-NNNN`) ve `Dispatches` (`DSP-YYYY-NNNN`) numaraları `DocumentSequences` tablosu üzerinde `SELECT ... FOR UPDATE` ile atomik üretilir.',
          '- **Winston Hata İzleme:** MySQL `1062` (`ER_DUP_ENTRY`) ve `1451`/`1217` (`ER_ROW_IS_REFERENCED`) kısıt hataları `409 Conflict` olarak döner, yapılandırılmış JSON formatında Winston loglarına yazılır ve `SYS_GENERAL` izleme panelinde görüntülenir.',
          '',
          '### İlgili Dokümantasyon Sayfaları',
          '- [ER Diyagramı & İlişkiler (`/erd-docs`)](/erd-docs)',
          '- [Normalizasyon Adımları & Tablolar (`/normalization-doc`)](/normalization-doc)'
        ].join('\n'),
        [
          '**ArmoryNet** is a military supply & defense logistics REST API managing **Aircraft (`AIRCRAFT`)**, **Tank & Armor (`TANK`)**, and **Ammunition (`AMMUNITION`)** inventories across hangars and depots, 420+ soldier dossiers, convoy supply tickets (`SupplyTickets`), and dispatches (`Dispatches`) under **4 operational roles**.',
          '',
          '### Security & Architecture Principles',
          '- **Authentication:** Server-side session cookie (`HttpOnly`, `SameSite=Lax`, named `armorynet.sid` or `__Host-armorynet.sid` under HTTPS).',
          '- **Role-Based Access Control (RBAC):** `REGISTRAR`, `COMMANDER`, `SYS_GENERAL`, `DISPATCHER`.',
          '- **Soft Lifecycle (No Physical Deletes):** All HTTP `DELETE` requests are rejected with `405 Method Not Allowed`; lifecycle transitions use `CANCELLED`, `DISCHARGED`, `IsQuarantined`, or `ReleasedAt`.',
          '- **Gapless Document Numbering:** `SupplyTickets` (`TCK-YYYY-NNNN`) and `Dispatches` (`DSP-YYYY-NNNN`) sequence numbers are allocated atomically via `SELECT ... FOR UPDATE` on `DocumentSequences`.',
          '- **Winston DB Error Observability:** MySQL `1062` (`ER_DUP_ENTRY`) and `1451`/`1217` (`ER_ROW_IS_REFERENCED`) constraint violations return `409 Conflict`, are written as structured JSON to Winston logs, and are surfaced in the `SYS_GENERAL` Monitoring console.',
          '',
          '### Related Documentation Pages',
          '- [ER Diagram & Relationships (`/erd-docs`)](/erd-docs)',
          '- [Normalization Steps & Tables (`/normalization-doc`)](/normalization-doc)'
        ].join('\n')
      )
    },
    servers: [
      {
        url: '/',
        description: L(lang, 'Aktif ArmoryNet Sunucusu', 'Current ArmoryNet Server')
      }
    ],
    tags: [
      { name: 'System', description: L(lang, 'Sistem sağlık kontrolü uç noktaları.', 'System health check endpoints.') },
      { name: 'Authentication', description: L(lang, 'Oturum açma, kapatma ve aktif kullanıcı/menü bilgisi.', 'Session login, logout, and active user/menu resolution.') },
      { name: 'Inventory & Hangar', description: L(lang, 'Tesisler (Hangar / Mühimmat Deposu), katalog kalemleri, 3D inceleme verisi ve lot stok yönetimi.', 'Facilities (Hangar / Ammunition Depot), catalog items, 3D inspect specs, and stock lot management.') },
      { name: 'Soldiers', description: L(lang, 'Birlik asker kayıtları, filtreleme, kimlik kartı verisi ve durum güncellemeleri.', 'Unit soldier registry, search/filtering, military ID card dossiers, and status updates.') },
      { name: 'Command & Personnel', description: L(lang, 'Askeri birlikler, yetkili personel kadrosu, komutan kaydı ve birlik atamaları.', 'Military units, 4-role staff roster, commander registration, and unit assignments.') },
      { name: 'Supply Tickets', description: L(lang, 'Konvoy tedarik talebi oluşturma, düzenleme, onaya gönderme, FEFO stok rezervasyonlu onay, ret ve iptal.', 'Convoy supply ticket creation, draft edits, submission, FEFO-locked approval, rejection, and cancellation.') },
      { name: 'Dispatches', description: L(lang, 'Onaylı dağıtım kuyruğu, konvoy sevkiyat planlama, çıkış (stok düşümü), transit ve teslimat onayı.', 'Approved distribution queue, convoy planning, physical stock-deducting dispatch, transit, and delivery confirmation.') },
      { name: 'Monitoring & Audit', description: L(lang, 'Rol kapsamlı KPI özeti, merkezi denetim konsolu ve Winston 1062/1451 hata log akışı.', 'Role-scoped dashboard KPIs, central audit console, and Winston 1062/1451 DB error log feed.') }
    ],
    components: {
      securitySchemes: {
        sessionCookie: {
          type: 'apiKey',
          in: 'cookie',
          name: 'armorynet.sid',
          description: L(lang, 'POST /api/auth/login ile verilen HttpOnly oturum çerezi.', 'HttpOnly session cookie issued by POST /api/auth/login.')
        }
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          required: ['error'],
          properties: {
            error: { type: 'string', example: 'Yetkisiz erişim: Rolünüz bu işlem için yetkili değil.' }
          }
        },
        UserContext: {
          type: 'object',
          properties: {
            personnelId: { type: 'integer', example: 1 },
            serviceNumberMasked: { type: 'string', example: '******0001' },
            firstName: { type: 'string', example: 'Kemal' },
            lastName: { type: 'string', example: 'Yildirim' },
            fullName: { type: 'string', example: 'Kemal Yildirim' },
            rankCode: { type: 'string', enum: ['LT', 'CPT', 'MAJ', 'LTC', 'COL', 'BG', 'MG', 'GEN'], example: 'GEN' },
            role: { type: 'string', enum: ['REGISTRAR', 'COMMANDER', 'SYS_GENERAL', 'DISPATCHER'], example: 'SYS_GENERAL' },
            roleLabel: { type: 'string', example: 'Sistem Generali (Üst Komutanlık)' },
            unitId: { type: 'integer', example: 1 },
            unitCode: { type: 'string', example: 'HQ-00' },
            unitName: { type: 'string', example: 'Genel Lojistik ve Harekat Komutanligi' },
            unitCity: { type: 'string', example: 'Ankara' },
            unitIsActive: { type: 'boolean', example: true },
            clearanceLevel: { type: 'string', enum: ['CONFIDENTIAL', 'SECRET', 'TOP_SECRET'], example: 'TOP_SECRET' },
            status: { type: 'string', enum: ['ACTIVE', 'ON_LEAVE', 'DISCHARGED'], example: 'ACTIVE' }
          }
        },
        WinstonDbErrorLog: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            timestamp: { type: 'string', format: 'date-time' },
            level: { type: 'string', enum: ['warn', 'error'], example: 'warn' },
            event: { type: 'string', example: 'MYSQL_CONSTRAINT_ERROR' },
            category: { type: 'string', enum: ['DUPLICATE_ENTRY', 'REFERENTIAL_INTEGRITY', 'DATABASE_ERROR'], example: 'DUPLICATE_ENTRY' },
            errno: { type: 'integer', nullable: true, example: 1062 },
            code: { type: 'string', example: 'ER_DUP_ENTRY' },
            sqlState: { type: 'string', example: '23000' },
            constraint: { type: 'string', nullable: true, example: 'uq_stock_depot_item_lot' },
            httpStatus: { type: 'integer', example: 409 },
            userMessage: { type: 'string', example: 'Bu tesiste aynı ürün ve lot numarası ile kayıt zaten mevcut.' },
            sqlMessage: { type: 'string', nullable: true },
            request: {
              type: 'object',
              nullable: true,
              properties: {
                method: { type: 'string', example: 'POST' },
                path: { type: 'string', example: '/api/inventory/stocks' },
                ip: { type: 'string', example: '127.0.0.1' }
              }
            },
            actor: {
              type: 'object',
              nullable: true,
              properties: {
                personnelId: { type: 'integer', example: 2 },
                fullName: { type: 'string', example: 'Selin Kaya' },
                rankCode: { type: 'string', example: 'MAJ' },
                role: { type: 'string', example: 'REGISTRAR' },
                unitCode: { type: 'string', example: 'HQ-00' },
                serviceNumberMasked: { type: 'string', example: '******0002' }
              }
            },
            stack: { type: 'string', nullable: true }
          }
        }
      }
    },
    paths: {
      '/api/health': {
        get: {
          tags: ['System'],
          summary: L(lang, 'API sağlık kontrolü', 'API health check'),
          description: L(lang, 'Sunucunun ayakta olduğunu doğrulamak için kimlik doğrulama gerektirmeyen sağlık kontrolü uç noktası.', 'Unauthenticated health check endpoint verifying the API process is live.'),
          responses: {
            200: {
              description: L(lang, 'Servis çalışıyor.', 'Service is healthy.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'ok' },
                      service: { type: 'string', example: 'ArmoryNet API' }
                    }
                  }
                }
              }
            }
          }
        }
      },

      '/api/auth/login': {
        post: {
          tags: ['Authentication'],
          summary: L(lang, 'Personel oturumu aç', 'Authenticate personnel session'),
          description: L(lang, 'Sicil numarası ve parola ile oturum açar, oturum kimliğini yeniler (session fixation koruması) ve role özel menü listesini döner. Dakikada 30 deneme hız limitine tabidir.', 'Authenticates using service number and password, regenerates the session ID (session fixation protection), and returns role-scoped navigation. Rate-limited to 30 attempts/minute.'),
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['username', 'password'],
                  properties: {
                    username: { type: 'string', example: 'AN20260001' },
                    password: { type: 'string', format: 'password', example: 'ArmoryNet2026!' }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: L(lang, 'Giriş başarılı, HttpOnly oturum çerezi atandı.', 'Login succeeded and HttpOnly session cookie was issued.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      user: { $ref: '#/components/schemas/UserContext' },
                      menu: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            id: { type: 'string' },
                            path: { type: 'string' },
                            label: { type: 'string' },
                            group: { type: 'string' }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            400: errResp('Eksik kullanıcı adı veya parola.', 'Missing username or password.', 'Sicil numarası ve parola zorunludur.'),
            401: errResp('Geçersiz kimlik bilgileri veya pasif personel.', 'Invalid credentials or inactive personnel.', 'Geçersiz kullanıcı adı veya parola.'),
            429: errResp('Giriş hız limiti aşıldı.', 'Login rate limit exceeded.', 'Çok fazla giriş denemesi yapıldı. Lütfen 1 dakika bekleyin.')
          }
        }
      },

      '/api/auth/logout': {
        post: {
          tags: ['Authentication'],
          summary: L(lang, 'Aktif oturumu kapat', 'Terminate active session'),
          description: L(lang, 'Sunucu tarafındaki oturumu sonlandırır ve oturum çerezini temizler.', 'Destroys the server-side session and clears the session cookie.'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: {
              description: L(lang, 'Oturum kapatıldı.', 'Session terminated.'),
              content: { 'application/json': { schema: okSchema } }
            }
          }
        }
      },

      '/api/auth/me': {
        get: {
          tags: ['Authentication'],
          summary: L(lang, 'Aktif oturum bilgisini getir', 'Get active authenticated user context'),
          description: L(lang, 'Veritabanından personelin güncel durumunu doğrular; personel artık ACTIVE değilse oturumu sonlandırır.', 'Re-validates personnel status against the database; destroys the session if the account is no longer ACTIVE.'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: {
              description: L(lang, 'Aktif kullanıcı ve rol menüsü.', 'Authenticated user profile and role menu.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      user: { $ref: '#/components/schemas/UserContext' },
                      menu: { type: 'array', items: { type: 'object' } }
                    }
                  }
                }
              }
            },
            401: stdErrors[401]
          }
        }
      },

      '/api/inventory/depots': {
        get: {
          tags: ['Inventory & Hangar'],
          summary: L(lang, 'Aktif tesisleri (Hangar & Mühimmat Deposu) listele', 'List active facilities (Hangars & Ammunition Depots)'),
          description: L(lang, 'Tüm roller için aktif `HANGAR` ve `AMMUNITION_DEPOT` tesislerini bağlı birlik ve sorumlu bilgisiyle listeler.', 'Lists all active `HANGAR` and `AMMUNITION_DEPOT` facilities with operating unit and manager details for all authenticated roles.'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: {
              description: L(lang, 'Tesis listesi.', 'List of depots.'),
              content: { 'application/json': { schema: { type: 'object', properties: { depots: { type: 'array', items: { type: 'object' } } } } } }
            },
            401: stdErrors[401]
          }
        }
      },

      '/api/inventory/items': {
        get: {
          tags: ['Inventory & Hangar'],
          summary: L(lang, 'Envanter kataloğunu listele', 'List inventory catalog items'),
          description: L(lang, 'Aktif `AIRCRAFT`, `TANK` ve `AMMUNITION` modellerini canlı toplam stok, rezerve ve kullanılabilir miktarlarıyla döner.', 'Returns active `AIRCRAFT`, `TANK`, and `AMMUNITION` catalog items with live on-hand, reserved, and available totals.'),
          security: [{ sessionCookie: [] }],
          parameters: [
            {
              name: 'category',
              in: 'query',
              description: L(lang, 'Kategori filtresi.', 'Optional category filter.'),
              schema: { type: 'string', enum: ['AIRCRAFT', 'TANK', 'AMMUNITION'] }
            }
          ],
          responses: {
            200: {
              description: L(lang, 'Katalog listesi.', 'Catalog items list.'),
              content: { 'application/json': { schema: { type: 'object', properties: { items: { type: 'array', items: { type: 'object' } } } } } }
            },
            401: stdErrors[401]
          }
        },
        post: {
          tags: ['Inventory & Hangar'],
          summary: L(lang, 'Yeni katalog modeli ekle (REGISTRAR)', 'Add a new catalog item (REGISTRAR)'),
          description: L(lang, 'Yalnızca `REGISTRAR` rolü yeni NSN/ModelCode tanımlar. Yinelenen NSN (`uq_items_nsn`) veya ModelCode (`uq_items_model_code`) MySQL `1062` / `409` üretir ve Winston loguna yazılır.', 'Restricted to `REGISTRAR`. Duplicate NSN (`uq_items_nsn`) or ModelCode (`uq_items_model_code`) triggers MySQL `1062` (`409 Conflict`) and is logged via Winston.'),
          security: [{ sessionCookie: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['nsn', 'itemName', 'category', 'unitWeightKg'],
                  properties: {
                    nsn: { type: 'string', pattern: '^[0-9]{13}$', example: '2350019999991' },
                    modelCode: { type: 'string', example: 'ALTAY-T3' },
                    itemName: { type: 'string', example: 'Altay T3 Prototip MBT' },
                    category: { type: 'string', enum: ['AIRCRAFT', 'TANK', 'AMMUNITION'], example: 'TANK' },
                    unitOfIssue: { type: 'string', enum: ['UNIT', 'CRATE', 'PACK'], example: 'UNIT' },
                    unitWeightKg: { type: 'number', example: 65000 },
                    shelfLifeDays: { type: 'integer', nullable: true, example: null },
                    reorderLevel: { type: 'integer', example: 4 },
                    manufacturer: { type: 'string', example: 'BMC Defense' },
                    originCountry: { type: 'string', example: 'Turkiye' },
                    crewCapacity: { type: 'integer', example: 4 },
                    maxSpeedKmh: { type: 'integer', example: 68 },
                    rangeKm: { type: 'integer', example: 520 },
                    primaryArmament: { type: 'string', example: '120mm L/55' },
                    armorOrAirframe: { type: 'string', example: 'Moduler Kompozit + AKKOR' },
                    engineSpec: { type: 'string', example: '1500 HP BATU V12' },
                    roleDescription: { type: 'string', example: 'Ana muharebe tanki' }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: L(lang, 'Katalog kaydı oluşturuldu.', 'Catalog item created.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      itemId: { type: 'integer', example: 49 },
                      modelCode: { type: 'string', example: 'ALTAY-T3' }
                    }
                  }
                }
              }
            },
            400: errResp('Geçersiz NSN veya zorunlu alan eksik.', 'Invalid NSN or missing fields.', 'NSN kodu tam olarak 13 rakam olmalıdır.'),
            401: stdErrors[401],
            403: stdErrors[403],
            409: errResp('MySQL 1062: Yinelenen NSN veya ModelCode (Winston loglanır).', 'MySQL 1062: Duplicate NSN or ModelCode (logged to Winston).', 'Bu NSN numarası ile katalog kaydı zaten mevcut.')
          }
        }
      },

      '/api/inventory/items/{id}': {
        get: {
          tags: ['Inventory & Hangar'],
          summary: L(lang, 'Tekil envanter kalemi 3D teknik dosyası ve lotları', 'Get single asset 3D inspect dossier & live lots'),
          description: L(lang, '3D Three.js inceleme modalı için teknik özellikler ile tesis bazlı tüm lot kayıtlarını döner.', 'Returns technical specifications for the Three.js 3D Asset Inspector along with live hangar/depot stock lots.'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Envanter kalemi ID.', 'Inventory item ID.')],
          responses: {
            200: {
              description: L(lang, 'Kalem teknik dosyası ve lot listesi.', 'Item dossier and stock lots.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      item: { type: 'object' },
                      lots: { type: 'array', items: { type: 'object' } }
                    }
                  }
                }
              }
            },
            400: errResp('Geçersiz kalem ID.', 'Invalid item ID.', 'Geçersiz envanter kalemi ID.'),
            401: stdErrors[401],
            404: errResp('Kalem bulunamadı.', 'Item not found.', 'Envanter kalemi bulunamadı.')
          }
        }
      },

      '/api/inventory/stocks': {
        get: {
          tags: ['Inventory & Hangar'],
          summary: L(lang, 'Hangar & Mühimmat lotlarını ve depo özetlerini listele', 'List Hangar & Ammunition stock lots and summaries'),
          description: L(lang, '`v_LotAvailability`, `v_DepotInventory` ve `v_HangarSummary` görünümlerini FEFO sırasıyla döner.', 'Returns FEFO-ordered lots from `v_LotAvailability` plus `v_DepotInventory` and `v_HangarSummary` views.'),
          security: [{ sessionCookie: [] }],
          parameters: [
            { name: 'depotType', in: 'query', schema: { type: 'string', enum: ['HANGAR', 'AMMUNITION_DEPOT'] } },
            { name: 'category', in: 'query', schema: { type: 'string', enum: ['AIRCRAFT', 'TANK', 'AMMUNITION'] } }
          ],
          responses: {
            200: {
              description: L(lang, 'Lotlar, depo özeti ve hangar özeti.', 'Lots, depot summary, and hangar summary.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      lots: { type: 'array', items: { type: 'object' } },
                      depotSummary: { type: 'array', items: { type: 'object' } },
                      hangarSummary: { type: 'array', items: { type: 'object' } }
                    }
                  }
                }
              }
            },
            401: stdErrors[401]
          }
        },
        post: {
          tags: ['Inventory & Hangar'],
          summary: L(lang, 'Yeni stok/lot girişi yap (REGISTRAR)', 'Receive new stock batch / lot (REGISTRAR)'),
          description: L(lang, 'Yalnızca `REGISTRAR` ekler. `trg_stock_bi` tetikleyicisi kategori-tesis uyumunu zorunlu tutar (`AMMUNITION` → `AMMUNITION_DEPOT`, `AIRCRAFT`/`TANK` → `HANGAR`). Aynı tesis+ürün+lot (`uq_stock_depot_item_lot`) MySQL `1062` / `409` üretir ve Winston loguna yazılır.', 'Restricted to `REGISTRAR`. `trg_stock_bi` enforces category-facility matching (`AMMUNITION` → `AMMUNITION_DEPOT`, `AIRCRAFT`/`TANK` → `HANGAR`). Duplicate `(DepotID, ItemID, LotNumber)` triggers MySQL `1062` (`409`) and logs to Winston.'),
          security: [{ sessionCookie: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['depotId', 'itemId', 'lotNumber', 'receivedQuantity', 'receivedDate'],
                  properties: {
                    depotId: { type: 'integer', example: 3 },
                    itemId: { type: 'integer', example: 39 },
                    lotNumber: { type: 'string', example: 'LOT-556-2026Z' },
                    receivedQuantity: { type: 'integer', minimum: 1, example: 50 },
                    receivedDate: { type: 'string', format: 'date', example: '2026-12-10' },
                    expiryDate: { type: 'string', format: 'date', nullable: true, example: '2029-01-01' }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: L(lang, 'Stok lotu kaydedildi.', 'Stock lot created.'),
              content: { 'application/json': { schema: { type: 'object', properties: { stockId: { type: 'integer', example: 61 } } } } }
            },
            400: errResp('Tesis-kategori uyumsuzluğu veya eksik alan.', 'Facility-category mismatch or invalid input.', 'AMMUNITION kalemleri yalnizca AMMUNITION_DEPOT tesislerine kaydedilebilir.'),
            401: stdErrors[401],
            403: stdErrors[403],
            409: errResp('MySQL 1062: Aynı tesis, ürün ve lot numarası zaten mevcut (Winston loglanır).', 'MySQL 1062: Duplicate depot+item+lot (logged to Winston).', 'Bu tesiste aynı ürün ve lot numarası ile kayıt zaten mevcut.')
          }
        }
      },

      '/api/inventory/stocks/{id}/quarantine': {
        patch: {
          tags: ['Inventory & Hangar'],
          summary: L(lang, 'Lot karantina / bakım durumunu değiştir (REGISTRAR)', 'Toggle stock quarantine / maintenance hold (REGISTRAR)'),
          description: L(lang, 'Karantinaya alınan lotlar tahsis ve sevkiyat dışında bırakılır.', 'Quarantined lots are excluded from allocation and dispatch.'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Stok (StockID) numarası.', 'Stock lot ID.')],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['isQuarantined'],
                  properties: {
                    isQuarantined: { type: 'boolean', example: true }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: L(lang, 'Karantina durumu güncellendi.', 'Quarantine flag updated.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ok: { type: 'boolean', example: true },
                      stockId: { type: 'integer', example: 1 },
                      isQuarantined: { type: 'boolean', example: true }
                    }
                  }
                }
              }
            },
            400: errResp('Geçersiz stok ID.', 'Invalid stock ID.', 'Geçersiz stok kaydı.'),
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Stok kaydı bulunamadı.', 'Stock lot not found.', 'Stok kaydı bulunamadı.')
          }
        }
      },

      '/api/soldiers': {
        get: {
          tags: ['Soldiers'],
          summary: L(lang, 'Asker listesini ve kimlik kartı verilerini getir', 'List soldiers with military ID card dossiers'),
          description: L(lang, '`COMMANDER` yalnızca kendi birliğini görür; diğer roller tüm birliklerde arama ve filtreleme yapabilir.', '`COMMANDER` is automatically scoped to their own unit; other roles can filter across all units.'),
          security: [{ sessionCookie: [] }],
          parameters: [
            { name: 'unitId', in: 'query', schema: { type: 'integer' } },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['ACTIVE', 'DEPLOYED', 'ON_LEAVE', 'DISCHARGED'] } },
            { name: 'specialty', in: 'query', schema: { type: 'string', enum: ['INFANTRY', 'TANK_CREW', 'AVIATION_TECH', 'ORDNANCE', 'CONVOY_ESCORT'] } },
            { name: 'q', in: 'query', description: L(lang, 'Sicil, ad, soyad, çağrı kodu veya doğum yeri araması.', 'Search by service number, name, callsign, or birth city.'), schema: { type: 'string' } }
          ],
          responses: {
            200: {
              description: L(lang, 'Asker listesi ve toplam sayı.', 'Soldier list and total count.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      soldiers: { type: 'array', items: { type: 'object' } },
                      total: { type: 'integer', example: 420 }
                    }
                  }
                }
              }
            },
            401: stdErrors[401]
          }
        },
        post: {
          tags: ['Soldiers'],
          summary: L(lang, 'Yeni asker kaydı oluştur (REGISTRAR)', 'Register a new soldier (REGISTRAR)'),
          description: L(lang, 'Yalnızca `REGISTRAR` yeni asker kaydı açar. Yinelenen sicil numarası (`uq_soldier_service_no`) MySQL `1062` / `409` üretir ve Winston loguna yazılır.', 'Restricted to `REGISTRAR`. Duplicate service number (`uq_soldier_service_no`) triggers MySQL `1062` (`409`) and logs to Winston.'),
          security: [{ sessionCookie: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['serviceNumber', 'firstName', 'lastName', 'rankCode', 'unitId', 'specialty'],
                  properties: {
                    serviceNumber: { type: 'string', minLength: 10, maxLength: 10, example: 'AS20260421' },
                    firstName: { type: 'string', example: 'Yigit' },
                    lastName: { type: 'string', example: 'Korkmaz' },
                    rankCode: { type: 'string', enum: ['PVT', 'CPL', 'SGT', 'SSG'], example: 'SGT' },
                    unitId: { type: 'integer', example: 2 },
                    specialty: { type: 'string', enum: ['INFANTRY', 'TANK_CREW', 'AVIATION_TECH', 'ORDNANCE', 'CONVOY_ESCORT'], example: 'CONVOY_ESCORT' },
                    bloodType: { type: 'string', enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], example: 'A+' },
                    birthDate: { type: 'string', format: 'date', example: '1999-04-12' },
                    birthCity: { type: 'string', example: 'Ankara' },
                    enlistmentDate: { type: 'string', format: 'date', example: '2026-01-10' },
                    callsign: { type: 'string', example: 'KURT-99' },
                    clearanceLevel: { type: 'string', enum: ['CONFIDENTIAL', 'SECRET', 'TOP_SECRET'], example: 'CONFIDENTIAL' },
                    weaponQualification: { type: 'string', example: 'MPT-76 + Gece Gorus' },
                    emergencyContact: { type: 'string', example: 'Hasan Korkmaz (Baba)' },
                    serviceNotes: { type: 'string', example: 'Temel birlik egitimi tamamlandi.' }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: L(lang, 'Asker kaydedildi.', 'Soldier registered.'),
              content: { 'application/json': { schema: { type: 'object', properties: { soldierId: { type: 'integer', example: 421 } } } } }
            },
            400: errResp('Geçersiz sicil veya zorunlu alan.', 'Invalid service number or required fields.', 'Asker sicil numarası 10 karakter olmalıdır (örn: AS20260421).'),
            401: stdErrors[401],
            403: stdErrors[403],
            409: errResp('MySQL 1062: Yinelenen asker sicil numarası (Winston loglanır).', 'MySQL 1062: Duplicate soldier service number (logged to Winston).', 'Bu sicil numarası ile kayıtlı bir personel/asker zaten mevcut.')
          }
        }
      },

      '/api/soldiers/{id}': {
        patch: {
          tags: ['Soldiers'],
          summary: L(lang, 'Asker durumunu, rütbesini, birliğini veya branşını güncelle (REGISTRAR)', 'Update soldier status, rank, unit, or specialty (REGISTRAR)'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Asker ID (SoldierID).', 'Soldier ID.')],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    rankCode: { type: 'string', enum: ['PVT', 'CPL', 'SGT', 'SSG'] },
                    unitId: { type: 'integer' },
                    specialty: { type: 'string', enum: ['INFANTRY', 'TANK_CREW', 'AVIATION_TECH', 'ORDNANCE', 'CONVOY_ESCORT'] },
                    status: { type: 'string', enum: ['ACTIVE', 'DEPLOYED', 'ON_LEAVE', 'DISCHARGED'], example: 'DEPLOYED' }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: L(lang, 'Asker kaydı güncellendi.', 'Soldier updated.'), content: { 'application/json': { schema: okSchema } } },
            400: errResp('Geçersiz asker ID.', 'Invalid soldier ID.', 'Geçersiz asker ID.'),
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Asker bulunamadı.', 'Soldier not found.', 'Asker kaydı bulunamadı.')
          }
        }
      },

      '/api/command/units': {
        get: {
          tags: ['Command & Personnel'],
          summary: L(lang, 'Askeri birlikleri, komutanlarını ve aktif mevcutlarını listele', 'List military units with commanders and active soldier counts'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: { description: L(lang, 'Birlik listesi.', 'List of military units.'), content: { 'application/json': { schema: { type: 'object', properties: { units: { type: 'array', items: { type: 'object' } } } } } } },
            401: stdErrors[401]
          }
        }
      },

      '/api/command/dispatchers': {
        get: {
          tags: ['Command & Personnel'],
          summary: L(lang, 'Aktif dağıtıcıları ve aktif görev sayılarını listele', 'List active dispatchers and active assignment counts'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: { description: L(lang, 'Dağıtıcı listesi.', 'Active dispatchers list.'), content: { 'application/json': { schema: { type: 'object', properties: { dispatchers: { type: 'array', items: { type: 'object' } } } } } } },
            401: stdErrors[401]
          }
        }
      },

      '/api/command/personnel': {
        get: {
          tags: ['Command & Personnel'],
          summary: L(lang, '4 rollü yetkili personel kadrosunu listele', 'List 4-role authorized personnel roster'),
          description: L(lang, '`SYS_GENERAL` dışındaki roller için sicil numaraları maskelenmiş (`******0001`) olarak döner.', 'Masks service numbers (`******0001`) for all roles except `SYS_GENERAL`.'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: { description: L(lang, 'Personel listesi.', 'Personnel roster.'), content: { 'application/json': { schema: { type: 'object', properties: { personnel: { type: 'array', items: { type: 'object' } } } } } } },
            401: stdErrors[401]
          }
        }
      },

      '/api/command/commanders': {
        post: {
          tags: ['Command & Personnel'],
          summary: L(lang, 'Yeni Komutan veya yetkili personel kaydet (SYS_GENERAL)', 'Register a new Commander or staff personnel (SYS_GENERAL)'),
          description: L(lang, 'Yalnızca `SYS_GENERAL` yeni personel açar, isteğe bağlı birlik komutanı atar ve giriş parolasını `scrypt` ile kaydeder. Yinelenen sicil numarası (`uq_pers_service_no`) MySQL `1062` / `409` üretir ve Winston loguna yazılır.', 'Restricted to `SYS_GENERAL`. Optionally assigns the personnel as unit commander and hashes login password with `scrypt`. Duplicate service number (`uq_pers_service_no`) triggers MySQL `1062` (`409`) and logs to Winston.'),
          security: [{ sessionCookie: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['serviceNumber', 'firstName', 'lastName', 'rankCode', 'unitId'],
                  properties: {
                    serviceNumber: { type: 'string', minLength: 10, maxLength: 10, example: 'AN20260020' },
                    firstName: { type: 'string', example: 'Murat' },
                    lastName: { type: 'string', example: 'Sahin' },
                    rankCode: { type: 'string', enum: ['LT', 'CPT', 'MAJ', 'LTC', 'COL', 'BG', 'MG', 'GEN'], example: 'COL' },
                    role: { type: 'string', enum: ['REGISTRAR', 'COMMANDER', 'SYS_GENERAL', 'DISPATCHER'], example: 'COMMANDER' },
                    unitId: { type: 'integer', example: 2 },
                    clearanceLevel: { type: 'string', enum: ['CONFIDENTIAL', 'SECRET', 'TOP_SECRET'], example: 'SECRET' },
                    assignAsUnitCommander: { type: 'boolean', example: true },
                    loginPassword: { type: 'string', format: 'password', minLength: 8, example: 'NewCommander2026!' }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: L(lang, 'Personel kaydedildi.', 'Personnel registered.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      personnelId: { type: 'integer', example: 11 },
                      serviceNumber: { type: 'string', example: 'AN20260020' },
                      role: { type: 'string', example: 'COMMANDER' }
                    }
                  }
                }
              }
            },
            400: errResp('Geçersiz sicil veya parola kuralı.', 'Invalid service number or weak password.', 'Sicil numarası tam olarak 10 karakter olmalıdır (örn: AN20260020).'),
            401: stdErrors[401],
            403: stdErrors[403],
            409: errResp('MySQL 1062: Yinelenen sicil numarası (Winston loglanır).', 'MySQL 1062: Duplicate service number (logged to Winston).', 'Bu sicil numarası ile kayıtlı bir personel/asker zaten mevcut.')
          }
        }
      },

      '/api/command/personnel/{id}': {
        patch: {
          tags: ['Command & Personnel'],
          summary: L(lang, 'Personel rol, birlik, yetki veya durumunu güncelle (SYS_GENERAL)', 'Update personnel role, unit, clearance, or status (SYS_GENERAL)'),
          description: L(lang, 'Değişiklikler `trg_pers_au` tetikleyicisiyle `AuditLog` tablosuna yazılır. Personel pasifleştirilirse veya birliği değişirse tüm aktif oturumları anında iptal edilir. **Önemli:** Bir birliğin aktif `CommanderID`\'si olan personelin `unitId` değerini değiştirmek `fk_units_commander` (`ON UPDATE RESTRICT`) üzerinden MySQL `1451`/`1217` (`409 Conflict`) üretir ve Winston loguna yazılır.', 'Mutations are recorded in `AuditLog` via `trg_pers_au`. Deactivating or reassigning a user invalidates all active sessions. **Important:** Changing `unitId` of an active unit commander triggers `fk_units_commander` (`ON UPDATE RESTRICT`) → MySQL `1451`/`1217` (`409 Conflict`) logged to Winston.'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Personel ID (PersonnelID).', 'Personnel ID.')],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    rankCode: { type: 'string', enum: ['LT', 'CPT', 'MAJ', 'LTC', 'COL', 'BG', 'MG', 'GEN'] },
                    role: { type: 'string', enum: ['REGISTRAR', 'COMMANDER', 'SYS_GENERAL', 'DISPATCHER'] },
                    unitId: { type: 'integer', example: 3 },
                    clearanceLevel: { type: 'string', enum: ['CONFIDENTIAL', 'SECRET', 'TOP_SECRET'] },
                    status: { type: 'string', enum: ['ACTIVE', 'ON_LEAVE', 'DISCHARGED'] }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: L(lang, 'Personel güncellendi.', 'Personnel updated.'), content: { 'application/json': { schema: okSchema } } },
            400: errResp('Geçersiz personel ID.', 'Invalid personnel ID.', 'Geçersiz personel ID.'),
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Personel bulunamadı.', 'Personnel not found.', 'Personel bulunamadı.'),
            409: errResp('MySQL 1451 / 1217: Aktif birlik komutanının birliği değiştirilemez (Winston loglanır).', 'MySQL 1451 / 1217: Cannot reassign unit of an active unit commander (logged to Winston).', 'Bu personel bir birliğin aktif komutanı olarak atandığı için birliği değiştirilemez veya kaydı silinemez. Önce birlik komutanlığını devredin.')
          }
        }
      },

      '/api/command/units/{id}/commander': {
        patch: {
          tags: ['Command & Personnel'],
          summary: L(lang, 'Birlik komutanı ata veya kaldır (SYS_GENERAL)', 'Assign or clear unit commander (SYS_GENERAL)'),
          description: L(lang, '`Units.CommanderID` bileşik yabancı anahtarı (`CommanderID, UnitID -> Personnel(PersonnelID, UnitID)`) komutanın aynı birliğe kayıtlı olmasını zorunlu kılar.', 'The composite FK `(CommanderID, UnitID) -> Personnel(PersonnelID, UnitID)` guarantees the commander belongs to the same unit.'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Birlik ID (UnitID).', 'Unit ID.')],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    commanderId: { type: 'integer', nullable: true, example: 6 }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: L(lang, 'Birlik komutanı güncellendi.', 'Unit commander updated.'), content: { 'application/json': { schema: okSchema } } },
            400: errResp('Komutan o birliğe kayıtlı değil (MySQL 1452).', 'Personnel does not belong to target unit (MySQL 1452).', 'Birlik komutanı atanacak personel o birliğe kayıtlı olmalıdır.'),
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Birlik bulunamadı.', 'Unit not found.', 'Birlik bulunamadı.'),
            409: errResp('MySQL 1062: Personel başka bir birliğin komutanı.', 'MySQL 1062: Personnel already commands another unit.', 'Bu personel halihazırda başka bir birliğin komutanı olarak atanmış.')
          }
        }
      },

      '/api/tickets': {
        get: {
          tags: ['Supply Tickets'],
          summary: L(lang, 'Tedarik taleplerini listele', 'List supply tickets'),
          description: L(lang, 'Rol kapsamlıdır: `COMMANDER` kendi birliğini, `DISPATCHER` onaylı/sevk aşamasındaki talepleri, `SYS_GENERAL` ve `REGISTRAR` tüm talepleri görür.', 'Role-scoped: `COMMANDER` sees own unit, `DISPATCHER` sees approved/dispatched/in-transit/delivered orders, `SYS_GENERAL` and `REGISTRAR` see all.'),
          security: [{ sessionCookie: [] }],
          parameters: [
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'] } },
            { name: 'priority', in: 'query', schema: { type: 'string', enum: ['ROUTINE', 'PRIORITY', 'URGENT', 'EMERGENCY'] } }
          ],
          responses: {
            200: { description: L(lang, 'Talep listesi (`v_TicketOverview`).', 'Ticket list from `v_TicketOverview`.'), content: { 'application/json': { schema: { type: 'object', properties: { tickets: { type: 'array', items: { type: 'object' } } } } } } },
            401: stdErrors[401]
          }
        },
        post: {
          tags: ['Supply Tickets'],
          summary: L(lang, 'Yeni konvoy tedarik talebi oluştur (COMMANDER)', 'Create a convoy supply ticket (COMMANDER)'),
          description: L(lang, 'Transaction içinde `DocumentSequences` (`FOR UPDATE`) üzerinden boşluksuz `TCK-YYYY-NNNN` numarası üretir ve 1–25 kalem ekler. Aynı kalem iki kez verilirse MySQL `1062` (`uq_ti_ticket_item`) oluşur.', 'Atomically allocates a gapless `TCK-YYYY-NNNN` number from `DocumentSequences` (`FOR UPDATE`) and inserts 1–25 items. Duplicate item lines trigger MySQL `1062` (`uq_ti_ticket_item`).'),
          security: [{ sessionCookie: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['requiredByDate', 'justification', 'soldierCount', 'items'],
                  properties: {
                    soldierCount: { type: 'integer', minimum: 0, maximum: 10000, example: 30 },
                    priority: { type: 'string', enum: ['ROUTINE', 'PRIORITY', 'URGENT', 'EMERGENCY'], example: 'URGENT' },
                    requiredByDate: { type: 'string', format: 'date', example: '2026-12-25' },
                    justification: { type: 'string', example: 'Zirhli tatbikat tank ve 120mm muhimmat destegi' },
                    submitNow: { type: 'boolean', example: true },
                    items: {
                      type: 'array',
                      minItems: 1,
                      maxItems: 25,
                      items: {
                        type: 'object',
                        required: ['itemId', 'quantityRequested'],
                        properties: {
                          itemId: { type: 'integer', example: 32 },
                          quantityRequested: { type: 'integer', minimum: 1, example: 2 }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: L(lang, 'Talep oluşturuldu.', 'Supply ticket created.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ticketId: { type: 'integer', example: 11 },
                      ticketNumber: { type: 'string', example: 'TCK-2026-0011' },
                      status: { type: 'string', enum: ['DRAFT', 'PENDING'], example: 'PENDING' }
                    }
                  }
                }
              }
            },
            400: errResp('Geçersiz talep parametreleri.', 'Invalid ticket payload.', 'Talep en az 1, en fazla 25 envanter kalemi içermelidir.'),
            401: stdErrors[401],
            403: stdErrors[403],
            409: errResp('MySQL 1062: Aynı kalem talebe iki kez eklenemez (Winston loglanır).', 'MySQL 1062: Duplicate item in ticket (logged to Winston).', 'Aynı envanter kalemi bir talebe birden fazla kez eklenemez.')
          }
        }
      },

      '/api/tickets/{id}': {
        get: {
          tags: ['Supply Tickets'],
          summary: L(lang, 'Talep detayını, kalemlerini, rezervasyonlarını ve sevkiyatlarını getir', 'Get full supply ticket details, items, allocations, and dispatches'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Talep ID (TicketID).', 'Ticket ID.')],
          responses: {
            200: {
              description: L(lang, 'Tam talep detayı.', 'Full ticket dossier.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ticket: { type: 'object' },
                      items: { type: 'array', items: { type: 'object' } },
                      allocations: { type: 'array', items: { type: 'object' } },
                      dispatches: { type: 'array', items: { type: 'object' } },
                      candidateLots: { type: 'array', items: { type: 'object' } }
                    }
                  }
                }
              }
            },
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Talep bulunamadı.', 'Ticket not found.', 'Tedarik talebi bulunamadı.')
          }
        },
        patch: {
          tags: ['Supply Tickets'],
          summary: L(lang, 'DRAFT durumundaki talebi düzenle (COMMANDER)', 'Edit a DRAFT supply ticket (COMMANDER)'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Talep ID (TicketID).', 'Ticket ID.')],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    priority: { type: 'string', enum: ['ROUTINE', 'PRIORITY', 'URGENT', 'EMERGENCY'] },
                    requiredByDate: { type: 'string', format: 'date' },
                    justification: { type: 'string' },
                    soldierCount: { type: 'integer' },
                    addLine: {
                      type: 'object',
                      properties: { itemId: { type: 'integer' }, quantityRequested: { type: 'integer' } }
                    },
                    updateLines: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: { ticketItemId: { type: 'integer' }, quantityRequested: { type: 'integer' } }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: L(lang, 'Taslak güncellendi.', 'Draft updated.'), content: { 'application/json': { schema: okSchema } } },
            400: errResp('Talep DRAFT durumunda değil.', 'Ticket is not in DRAFT status.', 'Yalnızca DRAFT durumundaki talepler düzenlenebilir.'),
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Talep bulunamadı.', 'Ticket not found.', 'Tedarik talebi bulunamadı.'),
            409: errResp('MySQL 1062: Kalem zaten talepte mevcut (Winston loglanır).', 'MySQL 1062: Duplicate ticket item (logged to Winston).', 'Aynı envanter kalemi bir talebe birden fazla kez eklenemez.')
          }
        }
      },

      '/api/tickets/{id}/submit': {
        post: {
          tags: ['Supply Tickets'],
          summary: L(lang, 'Taslak talebi SYS_GENERAL onayına gönder (COMMANDER)', 'Submit DRAFT ticket to SYS_GENERAL (COMMANDER)'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Talep ID (TicketID).', 'Ticket ID.')],
          responses: {
            200: {
              description: L(lang, 'Talep PENDING durumuna geçti.', 'Ticket transitioned to PENDING.'),
              content: { 'application/json': { schema: { type: 'object', properties: { ok: { type: 'boolean' }, status: { type: 'string', example: 'PENDING' } } } } }
            },
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Talep bulunamadı.', 'Ticket not found.', 'Tedarik talebi bulunamadı.')
          }
        }
      },

      '/api/tickets/{id}/approve': {
        post: {
          tags: ['Supply Tickets'],
          summary: L(lang, 'Talebi onayla, FEFO stok rezerve et ve Dağıtıcıya ata (SYS_GENERAL)', 'Approve ticket, reserve stock via FEFO, and assign Dispatcher (SYS_GENERAL)'),
          description: L(lang, '`SELECT ... FOR UPDATE` satır kilitleme ile eşzamanlı çift rezervasyonu engeller; özel onay miktarı verilmezse `sp_approve_ticket` saklı yordamını çağırır.', 'Uses `SELECT ... FOR UPDATE` row locking to prevent double-allocation; delegates to `sp_approve_ticket` when full quantities are approved.'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Talep ID (TicketID).', 'Ticket ID.')],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['dispatcherId'],
                  properties: {
                    dispatcherId: { type: 'integer', example: 4 },
                    approvals: {
                      type: 'array',
                      description: L(lang, 'İsteğe bağlı kısmi onay miktarları.', 'Optional custom per-line approved quantities.'),
                      items: {
                        type: 'object',
                        properties: {
                          ticketItemId: { type: 'integer' },
                          quantityApproved: { type: 'integer', minimum: 0 }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: L(lang, 'Talep onaylandı ve stok rezerve edildi.', 'Ticket approved and stock reserved.'),
              content: { 'application/json': { schema: { type: 'object', properties: { ok: { type: 'boolean' }, status: { type: 'string', example: 'APPROVED' }, assignedDispatcherId: { type: 'integer', example: 4 } } } } }
            },
            400: errResp('Geçersiz durum veya parametre.', 'Invalid ticket status or parameters.', 'Yalnızca PENDING durumundaki talepler onaylanabilir.'),
            401: stdErrors[401],
            403: stdErrors[403],
            409: errResp('Yetersiz stok veya eşzamanlı değişiklik.', 'Insufficient stock or concurrent update.', 'Onaylanan miktarı karşılayacak yeterli hangar veya mühimmat stoğu bulunmamaktadır.')
          }
        }
      },

      '/api/tickets/{id}/reject': {
        post: {
          tags: ['Supply Tickets'],
          summary: L(lang, 'Talebi gerekçeli reddet (SYS_GENERAL)', 'Reject supply ticket with reason (SYS_GENERAL)'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Talep ID (TicketID).', 'Ticket ID.')],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['rejectionReason'],
                  properties: {
                    rejectionReason: { type: 'string', example: 'Stok tahsisi ust oncelikli harekat planina ayrildi.' }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: L(lang, 'Talep reddedildi.', 'Ticket rejected.'), content: { 'application/json': { schema: { type: 'object', properties: { ok: { type: 'boolean' }, status: { type: 'string', example: 'REJECTED' } } } } } },
            400: errResp('Ret gerekçesi boş bırakılamaz.', 'Rejection reason is required.', 'Ret gerekçesi boş bırakılamaz.'),
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Talep bulunamadı.', 'Ticket not found.', 'Tedarik talebi bulunamadı.')
          }
        }
      },

      '/api/tickets/{id}/cancel': {
        post: {
          tags: ['Supply Tickets'],
          summary: L(lang, 'Sevk edilmemiş talebi iptal et ve rezervasyonları serbest bırak (COMMANDER / SYS_GENERAL)', 'Cancel pre-dispatch ticket and release reservations (COMMANDER / SYS_GENERAL)'),
          description: L(lang, '`sp_cancel_ticket` saklı yordamı ile atomik iptal yapar. Sevkiyatı başlamış talepler iptal edilemez.', 'Executes `sp_cancel_ticket` atomically. Rejects cancellation once any linked dispatch has left the depot.'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Talep ID (TicketID).', 'Ticket ID.')],
          responses: {
            200: { description: L(lang, 'Talep iptal edildi.', 'Ticket cancelled.'), content: { 'application/json': { schema: { type: 'object', properties: { ok: { type: 'boolean' }, status: { type: 'string', example: 'CANCELLED' } } } } } },
            400: errResp('Sevkiyatı başlamış talep iptal edilemez.', 'Dispatched ticket cannot be cancelled.', 'Sevkiyati baslamis bir talep iptal edilemez.'),
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Talep bulunamadı.', 'Ticket not found.', 'Tedarik talebi bulunamadı.')
          }
        }
      },

      '/api/dispatches': {
        get: {
          tags: ['Dispatches'],
          summary: L(lang, 'Konvoy sevkiyatlarını listele', 'List convoy dispatches'),
          description: L(lang, '`v_DispatchSummary` görünümü ile bağlı tahsis kalemlerini döner; `COMMANDER` kendi birliğine gelen sevkiyatları görür.', 'Returns `v_DispatchSummary` with attached allocations; scoped to destination unit for `COMMANDER`.'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: { description: L(lang, 'Sevkiyat listesi.', 'Dispatches list.'), content: { 'application/json': { schema: { type: 'object', properties: { dispatches: { type: 'array', items: { type: 'object' } } } } } } },
            401: stdErrors[401]
          }
        },
        post: {
          tags: ['Dispatches'],
          summary: L(lang, 'Yeni konvoy sevkiyatı oluştur ve rezervasyonları bağla (DISPATCHER)', 'Create convoy dispatch and attach allocations (DISPATCHER)'),
          description: L(lang, 'Transaction içinde `DocumentSequences` (`FOR UPDATE`) üzerinden boşluksuz `DSP-YYYY-NNNN` numarası üretir. `dispatchImmediately: true` ise çıkış anında `trg_dispatch_au` fiziksel stoğu tam 1 kez düşer.', 'Allocates a gapless `DSP-YYYY-NNNN` number from `DocumentSequences` (`FOR UPDATE`). When `dispatchImmediately: true`, `trg_dispatch_au` deducts physical `QuantityOnHand` exactly once.'),
          security: [{ sessionCookie: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['ticketId', 'originDepotId', 'plannedDeparture', 'expectedArrival'],
                  properties: {
                    ticketId: { type: 'integer', example: 1 },
                    originDepotId: { type: 'integer', example: 2 },
                    convoyCode: { type: 'string', example: 'CNV-KARTAL-01' },
                    assignedSoldiers: { type: 'integer', example: 16 },
                    plannedDeparture: { type: 'string', example: '2026-12-14 08:00:00' },
                    expectedArrival: { type: 'string', example: '2026-12-14 14:00:00' },
                    dispatchImmediately: { type: 'boolean', example: true }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: L(lang, 'Sevkiyat oluşturuldu.', 'Dispatch created.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      dispatchNumber: { type: 'string', example: 'DSP-2026-0007' },
                      dispatchId: { type: 'integer', example: 7 },
                      attachedCount: { type: 'integer', example: 2 },
                      status: { type: 'string', enum: ['PLANNED', 'DISPATCHED'], example: 'DISPATCHED' }
                    }
                  }
                }
              }
            },
            400: errResp('Rezervasyon bulunamadı veya tarih sırası hatalı.', 'No unassigned allocations or invalid timestamps.', 'Bu talep ve çıkış tesisi için sevkiyata atanmamış rezervasyon bulunamadı.'),
            401: stdErrors[401],
            403: stdErrors[403]
          }
        }
      },

      '/api/dispatches/queue': {
        get: {
          tags: ['Dispatches'],
          summary: L(lang, 'Dağıtım kuyruğunu getir (DISPATCHER / SYS_GENERAL)', 'Get approved distribution queue (DISPATCHER / SYS_GENERAL)'),
          description: L(lang, 'Onaylanmış tedarik emirlerini ve henüz sevkiyata bağlanmamış tesis bazlı rezervasyonları döner.', 'Returns approved supply orders and unassigned depot-level allocations awaiting convoy planning.'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: {
              description: L(lang, 'Atanmış emirler ve bekleyen rezervasyonlar.', 'Assigned orders and unassigned allocations.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      assignedOrders: { type: 'array', items: { type: 'object' } },
                      unassignedAllocations: { type: 'array', items: { type: 'object' } }
                    }
                  }
                }
              }
            },
            401: stdErrors[401],
            403: stdErrors[403]
          }
        }
      },

      '/api/dispatches/{id}/dispatch': {
        post: {
          tags: ['Dispatches'],
          summary: L(lang, 'Planlı sevkiyatı çıkışa al (PLANNED → DISPATCHED) (DISPATCHER)', 'Dispatch planned convoy (PLANNED → DISPATCHED) (DISPATCHER)'),
          description: L(lang, 'Tetikleyici (`trg_dispatch_au`) bağlı stok lotlarının fiziksel `QuantityOnHand` değerini tam bir kez düşer.', 'Trigger `trg_dispatch_au` atomically deducts physical `QuantityOnHand` from linked stock lots exactly once.'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Sevkiyat ID (DispatchID).', 'Dispatch ID.')],
          responses: {
            200: { description: L(lang, 'Sevkiyat çıkışı yapıldı.', 'Convoy dispatched.'), content: { 'application/json': { schema: { type: 'object', properties: { ok: { type: 'boolean' }, status: { type: 'string', example: 'DISPATCHED' } } } } } },
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Sevkiyat bulunamadı.', 'Dispatch not found.', 'Sevkiyat kaydı bulunamadı.')
          }
        }
      },

      '/api/dispatches/{id}/transit': {
        post: {
          tags: ['Dispatches'],
          summary: L(lang, 'Sevkiyatı yolda işaretle (DISPATCHED → IN_TRANSIT) (DISPATCHER)', 'Mark convoy in transit (DISPATCHED → IN_TRANSIT) (DISPATCHER)'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Sevkiyat ID (DispatchID).', 'Dispatch ID.')],
          responses: {
            200: { description: L(lang, 'Yolda olarak güncellendi.', 'Marked IN_TRANSIT.'), content: { 'application/json': { schema: { type: 'object', properties: { ok: { type: 'boolean' }, status: { type: 'string', example: 'IN_TRANSIT' } } } } } },
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Sevkiyat bulunamadı.', 'Dispatch not found.', 'Sevkiyat kaydı bulunamadı.')
          }
        }
      },

      '/api/dispatches/{id}/deliver': {
        post: {
          tags: ['Dispatches'],
          summary: L(lang, 'Sevkiyat teslimatını onayla (COMMANDER / DISPATCHER)', 'Confirm convoy delivery (COMMANDER / DISPATCHER)'),
          description: L(lang, 'Talebin tüm onaylı miktarları teslim edildiğinde `trg_dispatch_au` ilgili `SupplyTickets` kaydını otomatik olarak `DELIVERED` durumuna geçirir.', 'When all approved quantities for a ticket are delivered, `trg_dispatch_au` automatically transitions the parent `SupplyTickets` row to `DELIVERED`.'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Sevkiyat ID (DispatchID).', 'Dispatch ID.')],
          requestBody: {
            required: false,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    receivedById: { type: 'integer', description: L(lang, 'DISPATCHER onayında teslim alan personel ID (opsiyonel).', 'Optional receiving personnel ID when confirmed by DISPATCHER.') }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: L(lang, 'Teslimat onaylandı.', 'Delivery confirmed.'), content: { 'application/json': { schema: { type: 'object', properties: { ok: { type: 'boolean' }, status: { type: 'string', example: 'DELIVERED' } } } } } },
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Sevkiyat bulunamadı.', 'Dispatch not found.', 'Sevkiyat kaydı bulunamadı.')
          }
        }
      },

      '/api/dispatches/{id}/cancel': {
        post: {
          tags: ['Dispatches'],
          summary: L(lang, 'PLANNED durumundaki sevkiyatı iptal et (DISPATCHER)', 'Cancel a PLANNED dispatch and detach allocations (DISPATCHER)'),
          security: [{ sessionCookie: [] }],
          parameters: [idParam('Sevkiyat ID (DispatchID).', 'Dispatch ID.')],
          responses: {
            200: { description: L(lang, 'Sevkiyat iptal edildi ve rezervasyonlar çözüldü.', 'Dispatch cancelled and allocations detached.'), content: { 'application/json': { schema: { type: 'object', properties: { ok: { type: 'boolean' }, status: { type: 'string', example: 'CANCELLED' } } } } } },
            400: errResp('Yalnızca PLANNED sevkiyat iptal edilebilir.', 'Only PLANNED dispatches can be cancelled.', 'Yalnızca PLANNED durumundaki sevkiyatlar iptal edilebilir.'),
            401: stdErrors[401],
            403: stdErrors[403],
            404: errResp('Sevkiyat bulunamadı.', 'Dispatch not found.', 'Sevkiyat kaydı bulunamadı.')
          }
        }
      },

      '/api/monitoring/overview': {
        get: {
          tags: ['Monitoring & Audit'],
          summary: L(lang, 'Komuta paneli KPI ve özet verilerini getir', 'Get command dashboard KPIs and operational snapshot'),
          description: L(lang, 'Hangar hazırlığı (`AIRCRAFT`/`TANK`), mühimmat mevcudu, asker sayısı, bekleyen talepler, aktif konvoylar ve birlik gücünü rol kapsamlı olarak döner.', 'Returns role-scoped KPIs for hangar readiness, ammunition stock, soldier counts, pending tickets, active convoys, and unit strength.'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: {
              description: L(lang, 'KPI ve özet tablolar.', 'KPIs and dashboard summaries.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      kpis: { type: 'object' },
                      recentTickets: { type: 'array', items: { type: 'object' } },
                      unitStrength: { type: 'array', items: { type: 'object' } },
                      hangarAssets: { type: 'array', items: { type: 'object' } }
                    }
                  }
                }
              }
            },
            401: stdErrors[401]
          }
        }
      },

      '/api/monitoring/audit': {
        get: {
          tags: ['Monitoring & Audit'],
          summary: L(lang, 'Merkezi izleme, tedarik izlenebilirlik, AuditLog ve Winston DB hata logları (SYS_GENERAL)', 'Central monitoring, supply trace, AuditLog, and Winston DB error logs (SYS_GENERAL)'),
          security: [{ sessionCookie: [] }],
          responses: {
            200: {
              description: L(lang, 'Tam merkezi izleme paketi.', 'Complete central monitoring dataset.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      tickets: { type: 'array', items: { type: 'object' } },
                      hangar: { type: 'array', items: { type: 'object' } },
                      ammunition: { type: 'array', items: { type: 'object' } },
                      dispatches: { type: 'array', items: { type: 'object' } },
                      auditLog: { type: 'array', items: { type: 'object' } },
                      trace: { type: 'array', items: { type: 'object' } },
                      dbErrorLogs: { type: 'array', items: { $ref: '#/components/schemas/WinstonDbErrorLog' } },
                      dbErrorStats: {
                        type: 'object',
                        properties: {
                          total: { type: 'integer' },
                          count1062: { type: 'integer' },
                          count1451: { type: 'integer' },
                          countOther: { type: 'integer' }
                        }
                      }
                    }
                  }
                }
              }
            },
            401: stdErrors[401],
            403: stdErrors[403]
          }
        }
      },

      '/api/monitoring/db-errors': {
        get: {
          tags: ['Monitoring & Audit'],
          summary: L(lang, 'Canlı Winston 1062 / 1451 DB hata log akışı (SYS_GENERAL)', 'Live Winston 1062 / 1451 DB error log feed (SYS_GENERAL)'),
          description: L(lang, 'Winston tarafından `app/backend/logs/db-errors.log` dosyasına yazılan yapılandırılmış JSON hata kayıtlarını okur ve `errno` parametresine göre filtreler.', 'Reads structured JSON error records written by Winston to `app/backend/logs/db-errors.log` and filters by `errno`.'),
          security: [{ sessionCookie: [] }],
          parameters: [
            { name: 'errno', in: 'query', schema: { type: 'string', enum: ['ALL', '1062', '1451'], default: 'ALL' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 200, default: 100 } }
          ],
          responses: {
            200: {
              description: L(lang, 'Filtrelenmiş Winston logları ve sayaçlar.', 'Filtered Winston logs and summary stats.'),
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      logs: { type: 'array', items: { $ref: '#/components/schemas/WinstonDbErrorLog' } },
                      stats: {
                        type: 'object',
                        properties: {
                          total: { type: 'integer', example: 3 },
                          count1062: { type: 'integer', example: 2 },
                          count1451: { type: 'integer', example: 1 },
                          countOther: { type: 'integer', example: 0 }
                        }
                      },
                      filter: { type: 'string', example: 'ALL' }
                    }
                  }
                }
              }
            },
            401: stdErrors[401],
            403: stdErrors[403]
          }
        }
      }
    }
  };
}

module.exports = { buildOpenApiSpec };
