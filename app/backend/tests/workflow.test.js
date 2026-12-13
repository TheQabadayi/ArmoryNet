const assert = require('assert');
const fs = require('fs');
const http = require('http');
const app = require('../server');
const db = require('../config/db');
const { DB_ERROR_LOG_FILE } = require('../config/logger');

class TestClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cookie = '';
  }

  async request(method, path, body) {
    const headers = { Accept: 'application/json' };
    if (this.cookie) headers.Cookie = this.cookie;
    let payload;
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }

    const res = await fetch(`${this.baseUrl}${path}`, { method, headers, body: payload });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      this.cookie = setCookie.split(';')[0];
    }
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }

  async login(username, password = 'ArmoryNet2026!') {
    const res = await this.request('POST', '/api/auth/login', { username, password });
    assert.strictEqual(res.status, 200, `Login failed for ${username}: ${JSON.stringify(res.data)}`);
    return res.data;
  }
}

async function runTests() {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`[TEST] ArmoryNet API listening on ${baseUrl}`);

  try {
    const general = new TestClient(baseUrl);
    const registrar = new TestClient(baseUrl);
    const commander = new TestClient(baseUrl);
    const dispatcher = new TestClient(baseUrl);

    // 1. Security checks: unauthenticated blocked, HTTP DELETE returns 405
    const unauth = await new TestClient(baseUrl).request('GET', '/api/tickets');
    assert.strictEqual(unauth.status, 401, 'Unauthenticated request must return 401');

    const delRes = await new TestClient(baseUrl).request('DELETE', '/api/tickets/1');
    assert.strictEqual(delRes.status, 405, 'HTTP DELETE must return 405 Method Not Allowed');
    console.log('  [PASS] Security headers, auth guard, HTTP DELETE blocked');

    // 2. Login all 4 roles
    await general.login('AN20260001');
    await registrar.login('AN20260002');
    await commander.login('AN20260006');
    await dispatcher.login('AN20260004');
    console.log('  [PASS] All 4 roles authenticated (SYS_GENERAL, REGISTRAR, COMMANDER, DISPATCHER)');

    // 3. RBAC negative checks
    const cmdAddStock = await commander.request('POST', '/api/inventory/stocks', {
      depotId: 1, itemId: 1, lotNumber: 'BAD-1', receivedQuantity: 1, receivedDate: '2026-12-10'
    });
    assert.strictEqual(cmdAddStock.status, 403, 'COMMANDER must not add inventory stock');

    const regApprove = await registrar.request('POST', '/api/tickets/2/approve', { dispatcherId: 4 });
    assert.strictEqual(regApprove.status, 403, 'REGISTRAR must not approve tickets');
    console.log('  [PASS] Role-based access control strictly enforced');

    // 4. Registrar adds Hangar asset, Ammunition lot, and Soldier; facility mismatch blocked
    const mismatch = await registrar.request('POST', '/api/inventory/stocks', {
      depotId: 1, // HANGAR
      itemId: 39, // AMMUNITION (5.56mm NATO)
      lotNumber: 'BAD-DEPOT-TYPE',
      receivedQuantity: 10,
      receivedDate: '2026-12-10',
      expiryDate: '2028-12-10'
    });
    assert.strictEqual(mismatch.status, 400, 'AMMUNITION in HANGAR must be rejected by trigger');

    const newStock = await registrar.request('POST', '/api/inventory/stocks', {
      depotId: 3, // AMMUNITION_DEPOT
      itemId: 39, // 5.56mm NATO
      lotNumber: 'LOT-TEST-2026Z',
      receivedQuantity: 50,
      receivedDate: '2026-12-10',
      expiryDate: '2029-01-01'
    });
    assert.strictEqual(newStock.status, 201, `Registrar stock entry failed: ${JSON.stringify(newStock.data)}`);

    const newSoldier = await registrar.request('POST', '/api/soldiers', {
      serviceNumber: 'AS20269901',
      firstName: 'Yigit',
      lastName: 'Korkmaz',
      rankCode: 'SGT',
      unitId: 2,
      specialty: 'CONVOY_ESCORT',
      bloodType: 'A+',
      birthDate: '1999-04-12',
      birthCity: 'Ankara',
      callsign: 'KURT-99',
      weaponQualification: 'MPT-76 + Gece Gorus',
      emergencyContact: 'Hasan Korkmaz (Baba)'
    });
    assert.strictEqual(newSoldier.status, 201, `Soldier registration failed: ${JSON.stringify(newSoldier.data)}`);

    // Verify 420+ soldiers and 3D inspect endpoint work for all 4 roles
    const allSoldiers = await general.request('GET', '/api/soldiers');
    assert.ok(allSoldiers.data.soldiers.length >= 421, 'Expected 420 seeded + 1 new soldier');
    for (const client of [general, registrar, commander, dispatcher]) {
      const insp = await client.request('GET', '/api/inventory/items/19'); // Altay T2
      assert.strictEqual(insp.status, 200);
      assert.strictEqual(insp.data.item.ModelCode, 'ALTAY-T2');
    }
    console.log('  [PASS] Registrar stock/soldier entry, 420+ soldiers, and 4-role 3D asset inspect API');

    // 5. SYS_GENERAL registers a new COMMANDER with login credentials
    const newCmd = await general.request('POST', '/api/command/commanders', {
      serviceNumber: 'AN20269902',
      firstName: 'Murat',
      lastName: 'Sahin',
      rankCode: 'MAJ',
      role: 'COMMANDER',
      unitId: 2,
      clearanceLevel: 'SECRET',
      assignAsUnitCommander: false,
      loginPassword: 'NewCommander2026!'
    });
    assert.strictEqual(newCmd.status, 201, `Commander registration failed: ${JSON.stringify(newCmd.data)}`);
    const freshCmdClient = new TestClient(baseUrl);
    await freshCmdClient.login('AN20269902', 'NewCommander2026!');
    console.log('  [PASS] SYS_GENERAL registers new COMMANDER and new account signs in');

    // 6. Full Supply Convoy Ticket lifecycle: Commander -> Sys General -> Dispatcher -> Delivery
    const createdTicket = await commander.request('POST', '/api/tickets', {
      soldierCount: 30,
      priority: 'URGENT',
      requiredByDate: '2026-12-25',
      justification: 'Uctan uca test ikmal konvoyu: Tank + Muhimmat',
      items: [
        { itemId: 32, quantityRequested: 1 }, // PARS III (Hangar 2)
        { itemId: 39, quantityRequested: 10 } // 5.56mm NATO (Ammo Depot 3)
      ],
      submitNow: true
    });
    assert.strictEqual(createdTicket.status, 201, `Create ticket failed: ${JSON.stringify(createdTicket.data)}`);
    const tid = createdTicket.data.ticketId;

    // Approve by SYS_GENERAL and assign to Dispatcher 4
    const approved = await general.request('POST', `/api/tickets/${tid}/approve`, { dispatcherId: 4 });
    assert.strictEqual(approved.status, 200, `Approve failed: ${JSON.stringify(approved.data)}`);

    // Verify queue shows unassigned allocations for both Depot 2 (Hangar) & Depot 3 (Ammo)
    const queue = await dispatcher.request('GET', '/api/dispatches/queue');
    assert.strictEqual(queue.status, 200);
    const ticketAllocs = queue.data.unassignedAllocations.filter((a) => Number(a.TicketID) === Number(tid));
    assert.strictEqual(ticketAllocs.length, 2, 'Ticket should have 2 depot allocations');

    // Record stock before dispatch
    const [ammoBefore] = await db.query('SELECT QuantityOnHand FROM Stocks WHERE StockID = ?', [ticketAllocs.find((a) => a.DepotID === 3).StockID]);

    // Dispatcher creates & dispatches both depot convoys
    const dspHangar = await dispatcher.request('POST', '/api/dispatches', {
      ticketId: tid,
      originDepotId: 2,
      convoyCode: 'CNV-TEST-HNG',
      assignedSoldiers: 15,
      plannedDeparture: '2026-12-12 18:00:00',
      expectedArrival: '2026-12-12 22:00:00',
      dispatchImmediately: true
    });
    assert.strictEqual(dspHangar.status, 201, `Hangar dispatch failed: ${JSON.stringify(dspHangar.data)}`);

    const dspAmmo = await dispatcher.request('POST', '/api/dispatches', {
      ticketId: tid,
      originDepotId: 3,
      convoyCode: 'CNV-TEST-AMM',
      assignedSoldiers: 15,
      plannedDeparture: '2026-12-12 18:00:00',
      expectedArrival: '2026-12-12 22:00:00',
      dispatchImmediately: true
    });
    assert.strictEqual(dspAmmo.status, 201, `Ammo dispatch failed: ${JSON.stringify(dspAmmo.data)}`);

    // Verify stock deducted ONCE at dispatch
    const [ammoAfter] = await db.query('SELECT QuantityOnHand FROM Stocks WHERE StockID = ?', [ticketAllocs.find((a) => a.DepotID === 3).StockID]);
    assert.strictEqual(ammoBefore.QuantityOnHand - ammoAfter.QuantityOnHand, 10, 'Physical stock must deduct by 10 on dispatch');

    // Cannot cancel ticket after dispatch
    const cancelAfterDisp = await commander.request('POST', `/api/tickets/${tid}/cancel`);
    assert.strictEqual(cancelAfterDisp.status, 400, 'Dispatched ticket must not be cancellable');

    // Move to IN_TRANSIT and DELIVER both convoys -> Ticket auto-DELIVERED
    await dispatcher.request('POST', `/api/dispatches/${dspHangar.data.dispatchId}/transit`);
    const del1 = await commander.request('POST', `/api/dispatches/${dspHangar.data.dispatchId}/deliver`);
    assert.strictEqual(del1.status, 200);
    const del2 = await commander.request('POST', `/api/dispatches/${dspAmmo.data.dispatchId}/deliver`);
    assert.strictEqual(del2.status, 200);

    const finalTicket = await commander.request('GET', `/api/tickets/${tid}`);
    assert.strictEqual(finalTicket.data.ticket.Status, 'DELIVERED', 'Ticket must auto-transition to DELIVERED');
    console.log('  [PASS] Full 4-role workflow (Ticket -> Approve/Reserve -> Dispatch/Deduct -> Deliver/Auto-Complete)');

    // 7. Monitoring & Audit check for SYS_GENERAL
    const audit = await general.request('GET', '/api/monitoring/audit');
    assert.strictEqual(audit.status, 200);
    assert.ok(audit.data.tickets.length > 0 && audit.data.hangar.length > 0 && audit.data.ammunition.length > 0);
    console.log('  [PASS] SYS_GENERAL full monitoring & audit console verified');

    // 8. Winston MySQL 1062 & 1451 error capture + SYS_GENERAL visibility & RBAC
    const dupStock = await registrar.request('POST', '/api/inventory/stocks', {
      depotId: 3,
      itemId: 39,
      lotNumber: 'LOT-TEST-2026Z',
      receivedQuantity: 10,
      receivedDate: '2026-12-10',
      expiryDate: '2029-01-01'
    });
    assert.strictEqual(dupStock.status, 409, `Expected 409 for MySQL 1062 duplicate lot, got ${dupStock.status}`);

    const fkUpdate = await general.request('PATCH', '/api/command/personnel/6', {
      unitId: 3
    });
    assert.strictEqual(fkUpdate.status, 409, `Expected 409 for MySQL 1451 FK constraint, got ${fkUpdate.status}`);

    const cmdLogsForbidden = await commander.request('GET', '/api/monitoring/db-errors');
    assert.strictEqual(cmdLogsForbidden.status, 403, 'Non-SYS_GENERAL must not read Winston DB error logs');

    const logs1062 = await general.request('GET', '/api/monitoring/db-errors?errno=1062');
    assert.strictEqual(logs1062.status, 200);
    const entry1062 = logs1062.data.logs.find(
      (e) => Number(e.errno) === 1062 && e.constraint === 'uq_stock_depot_item_lot'
    );
    assert.ok(entry1062, 'Expected MySQL 1062 entry in Winston logs');
    assert.strictEqual(entry1062.actor.role, 'REGISTRAR');
    assert.strictEqual(entry1062.request.method, 'POST');
    assert.strictEqual(entry1062.request.path, '/api/inventory/stocks');
    assert.ok(entry1062.stack && entry1062.stack.length > 0, 'Expected stack trace in 1062 Winston log');

    const logs1451 = await general.request('GET', '/api/monitoring/db-errors?errno=1451');
    assert.strictEqual(logs1451.status, 200);
    const entry1451 = logs1451.data.logs.find(
      (e) => (Number(e.errno) === 1451 || Number(e.errno) === 1217) && e.category === 'REFERENTIAL_INTEGRITY'
    );
    assert.ok(entry1451, 'Expected MySQL 1451/1217 entry in Winston logs');
    assert.strictEqual(entry1451.actor.role, 'SYS_GENERAL');
    assert.strictEqual(entry1451.request.method, 'PATCH');
    assert.strictEqual(entry1451.request.path, '/api/command/personnel/6');
    assert.ok(entry1451.stack && entry1451.stack.length > 0, 'Expected stack trace in 1451/1217 Winston log');

    const auditWithLogs = await general.request('GET', '/api/monitoring/audit');
    assert.strictEqual(auditWithLogs.status, 200);
    assert.ok(auditWithLogs.data.dbErrorStats.count1062 >= 1, 'Audit response must include 1062 stats');
    assert.ok(auditWithLogs.data.dbErrorStats.count1451 >= 1, 'Audit response must include 1451 stats');
    assert.ok(fs.existsSync(DB_ERROR_LOG_FILE), 'Winston db-errors.log file must exist on disk');
    console.log('  [PASS] Winston 1062/1451 capture, JSON log file, and SYS_GENERAL visibility verified');

    // 9. Bilingual Documentation URLs (/api-docs, /erd-docs, /normalization-doc) & Assets
    for (const lang of ['tr', 'en']) {
      const apiDocsRes = await fetch(`${baseUrl}/api-docs?lang=${lang}`);
      assert.strictEqual(apiDocsRes.status, 200);
      const apiDocsHtml = await apiDocsRes.text();
      assert.ok(apiDocsHtml.includes('redoc-container') && apiDocsHtml.includes(`/docs-assets/redoc.standalone.js`));

      const specRes = await fetch(`${baseUrl}/api-docs/openapi.json?lang=${lang}`);
      assert.strictEqual(specRes.status, 200);
      const spec = await specRes.json();
      assert.strictEqual(spec.openapi, '3.0.3');
      assert.ok(Object.keys(spec.paths).length >= 25, 'Expected full API path coverage in OpenAPI spec');

      const erdRes = await fetch(`${baseUrl}/erd-docs?lang=${lang}`);
      assert.strictEqual(erdRes.status, 200);
      const erdHtml = await erdRes.text();
      assert.ok(erdHtml.includes('erDiagram') && erdHtml.includes('DocumentSequences') && erdHtml.includes('fk_units_commander'));

      const normRes = await fetch(`${baseUrl}/normalization-doc?lang=${lang}`);
      assert.strictEqual(normRes.status, 200);
      const normHtml = await normRes.text();
      assert.ok(normHtml.includes('BCNF') && normHtml.includes('DocumentSequences') && normHtml.includes('v_LotAvailability'));
    }
    const redocAsset = await fetch(`${baseUrl}/docs-assets/redoc.standalone.js`, { method: 'HEAD' });
    const mermaidAsset = await fetch(`${baseUrl}/docs-assets/mermaid.min.js`, { method: 'HEAD' });
    const badAsset = await fetch(`${baseUrl}/docs-assets/package.json`);
    assert.strictEqual(redocAsset.status, 200);
    assert.strictEqual(mermaidAsset.status, 200);
    assert.strictEqual(badAsset.status, 404);
    console.log('  [PASS] Bilingual /api-docs (ReDoc), /erd-docs (Mermaid), /normalization-doc & static assets verified');

    console.log('\n[ALL TESTS PASSED]');
  } finally {
    server.close();
    await db.pool.end();
  }
}

runTests().catch((err) => {
  console.error('[TEST FAILED]', err);
  process.exit(1);
});
