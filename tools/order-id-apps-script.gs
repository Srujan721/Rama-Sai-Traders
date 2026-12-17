/**
 * Rama Sai Traders: order ID counter and order log.
 *
 * A Google Apps Script web app, kept inside the Google Sheet that logs
 * the orders. The website calls it once when a customer taps
 * "Send order on WhatsApp" (or "Copy order text") and gets back the next
 * order ID for the day, in India time:
 *
 *   RST-DDMMYY-NNN   e.g. RST-171226-001, RST-171226-002, ...
 *
 * The count starts again at 001 every day. LockService makes sure two
 * customers ordering at the same moment never get the same number.
 * Each order is also written as one row in the "Orders" tab.
 *
 * Deploy steps: see tools/ORDER-ID-SETUP.md in the website repository.
 */

var TZ = 'Asia/Kolkata';
var PREFIX = 'RST';
var SHEET = 'Orders';
var HEADER = ['Time (IST)', 'Order ID', 'Name', 'Phone', 'Order type', 'Items',
              'Total', 'Address', 'Map link', 'Notes'];

/* Website call: issues the next ID and logs the order. */
function doPost(e) {
  var data = {};
  try { data = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { data = {}; }
  var now = new Date();
  var day = Utilities.formatDate(now, TZ, 'ddMMyy');
  var id;
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (err) {
    return json_({ ok: false, error: 'busy' });   // the site then uses its own fallback ID
  }
  try {
    var props = PropertiesService.getScriptProperties();
    var key = 'count-' + day;
    var n = Number(props.getProperty(key) || 0) + 1;
    props.setProperty(key, String(n));
    id = PREFIX + '-' + day + '-' + ('00' + n).slice(-3);
    try {
      sheet_().appendRow([
        Utilities.formatDate(now, TZ, 'dd-MM-yyyy HH:mm:ss'), id,
        cut_(data.name, 100), cut_(data.phone, 30), cut_(data.type, 40),
        cut_(data.items, 4000), cut_(data.total, 100), cut_(data.address, 500),
        cut_(data.map, 300), cut_(data.notes, 1000)
      ]);
    } catch (err) {
      console.error('Order ' + id + ' not logged: ' + err);   // the ID is still given out
    }
  } finally {
    lock.releaseLock();
  }
  cleanup_(day);
  return json_({ ok: true, id: id });
}

/* Opening the web app URL in a browser only shows today's count; it issues no ID. */
function doGet() {
  var day = Utilities.formatDate(new Date(), TZ, 'ddMMyy');
  var n = Number(PropertiesService.getScriptProperties().getProperty('count-' + day) || 0);
  return json_({ ok: true, service: 'Rama Sai Traders order IDs', today: day, ordersToday: n });
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
  }
  return sh;
}

/* Removes day counters older than about 10 days so the store stays small. */
function cleanup_(day) {
  var props = PropertiesService.getScriptProperties();
  var all = props.getKeys();
  if (all.length < 15) return;
  var keep = {};
  for (var i = 0; i < 10; i++) {
    keep['count-' + Utilities.formatDate(new Date(Date.now() - i * 86400000), TZ, 'ddMMyy')] = true;
  }
  all.forEach(function (k) { if (k.indexOf('count-') === 0 && !keep[k]) props.deleteProperty(k); });
}

function cut_(v, max) {
  var s = v == null ? '' : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;   // keep the sheet from reading customer text as a formula
  return s.length > max ? s.slice(0, max) : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
