/**
 * Máy chủ lưu lời chúc cho "Cây thông mật mã" (Google Apps Script + Google Sheets).
 * Dán toàn bộ file này vào Extensions > Apps Script của một Google Sheet trống.
 *
 * Mật khẩu admin KHÔNG nằm trong code: đặt ở Project Settings > Script properties
 *   Tên: ADMIN_PASSWORD     Giá trị: mật khẩu admin của bạn
 */
const ADMIN_NAME = 'soul';   // tên admin, chỉ người có mật khẩu mới dùng được tên này
const MAX_PER_NAME = 5;      // số lời chúc tối đa cho mỗi tên
const SHEET_NAME = 'wishes';

function doGet() {
  return out_({ ok: true, msg: 'Cây thông mật mã đang chạy' });
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad_request' }); }
  try {
    if (req.action === 'add') return out_(addWish_(req));
    if (req.action === 'list') return out_(listWishes_(req));
    return out_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return out_({ ok: false, error: 'server_error' });
  }
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['ts', 'name', 'text']);
    sh.getRange('B2:C').setNumberFormat('@'); // luôn là văn bản, không bị hiểu thành công thức
  }
  return sh;
}

function isAdmin_(password) {
  const real = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  return !!real && String(password || '') === real;
}

function norm_(s) {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

// Ai cũng nhận được danh sách tên; chỉ người đúng mật khẩu admin mới nhận thêm nội dung lời chúc.
function listWishes_(req) {
  const sh = sheet_(), n = sh.getLastRow() - 1, admin = isAdmin_(req.password);
  const rows = n > 0 ? sh.getRange(2, 1, n, 3).getValues() : [];
  const list = rows.map(function (r, i) {
    const w = { id: i + 2, ts: Number(r[0]) || 0, name: String(r[1]) };
    if (admin) w.text = String(r[2]);
    return w;
  });
  list.sort(function (a, b) { return b.ts - a.ts; });
  return { ok: true, admin: admin, wishes: list.slice(0, 300) };
}

function addWish_(req) {
  const name = String(req.name || '').trim().slice(0, 24);
  const text = String(req.text || '').trim().slice(0, 160);
  if (!name || !text) return { ok: false, error: 'empty' };
  if (norm_(name) === norm_(ADMIN_NAME) && !isAdmin_(req.password)) return { ok: false, error: 'reserved' };

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_(), n = sh.getLastRow() - 1;
    if (n > 0) {
      const names = sh.getRange(2, 2, n, 1).getValues();
      let mine = 0;
      names.forEach(function (r) { if (norm_(r[0]) === norm_(name)) mine++; });
      if (mine >= MAX_PER_NAME) return { ok: false, error: 'limit' };
    }
    sh.appendRow([Date.now(), name, text]);
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}
