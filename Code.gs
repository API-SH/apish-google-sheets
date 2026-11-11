/**
 * API.SH for Google Sheets: pull public web data (every API.SH platform and endpoint, listed live from the API) into your sheet.
 * Menu: Extensions → API.SH. Custom function: =APISH("/tiktok/v1/channel", "username", "nasa")
 */
var API = 'https://api.api.sh';

function onInstall(e) { onOpen(e); }
function onOpen(e) {
  SpreadsheetApp.getUi().createAddonMenu()
    .addItem('Open API.SH', 'showSidebar')
    .addItem('Set API key', 'promptKey')
    .addSeparator()
    .addItem('Help', 'showHelp')
    .addToUi();
}

function showSidebar() {
  var t = HtmlService.createTemplateFromFile('Sidebar');
  SpreadsheetApp.getUi().showSidebar(t.evaluate().setTitle('API.SH'));
}
function showHelp() {
  var html = HtmlService.createHtmlOutput(
    '<div style="font:13px/1.5 Arial,sans-serif">' +
    '<p><b>API.SH</b> turns public web data into tables: profiles, posts, products, listings, search results and more from social networks, shops, maps, travel, jobs and real estate sites.</p>' +
    '<p>1. Get a free key (' + freeCredits() + ') at <a href="https://api.sh" target="_blank">api.sh</a> and add it with <i>Set API key</i>.<br>' +
    '2. Open the sidebar, pick a platform and endpoint, fill the parameters and insert.<br>' +
    '3. Or use a formula: <code>=APISH("/tiktok/v1/channel", "username", "nasa")</code>.</p>' +
    '<p>Docs: <a href="https://api.sh/docs" target="_blank">api.sh/docs</a> · Support: support@api.sh</p></div>').setWidth(420).setHeight(260);
  SpreadsheetApp.getUi().showModalDialog(html, 'API.SH help');
}
function promptKey() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('API.SH key', 'Paste your API key (from api.sh → API keys). It is stored only for your Google account.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  setKey(r.getResponseText());
  ui.alert('Saved. Open Extensions → API.SH → Open API.SH to pull data.');
}

// The key is saved for the user and, so that =APISH() formulas can use it (they run without the user's identity), for this
// spreadsheet. Anyone who can edit the spreadsheet can run formulas that use it.
function setKey(k) {
  var v = String(k || '').trim();
  PropertiesService.getUserProperties().setProperty('APISH_API_KEY', v);
  try { PropertiesService.getDocumentProperties().setProperty('APISH_API_KEY', v); } catch (e) {}
  return hasKey();
}
function hasKey() { return !!PropertiesService.getUserProperties().getProperty('APISH_API_KEY'); }
function key_() {
  var k = null;
  try { k = PropertiesService.getUserProperties().getProperty('APISH_API_KEY'); } catch (e) {}
  if (!k) try { k = PropertiesService.getDocumentProperties().getProperty('APISH_API_KEY'); } catch (e) {}
  if (!k) throw new Error('Add your API.SH key first: Extensions → API.SH → Set API key.');
  return k;
}

function url_(endpoint, params) {
  var q = [];
  for (var k in params) if (params[k] !== '' && params[k] != null) q.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
  return API + endpoint + (q.length ? '?' + q.join('&') : '');
}
function fetch_(endpoint, params, apiKey) {
  var res = UrlFetchApp.fetch(url_(endpoint, params), { headers: { 'x-api-key': apiKey || key_(), 'user-agent': 'api.sh-sheets/0.1' }, muteHttpExceptions: true });
  return { code: res.getResponseCode(), text: res.getContentText(), credits: (res.getHeaders()['x-credits-used'] || res.getHeaders()['X-Credits-Used'] || '') };
}
function error_(r) {
  try { var j = JSON.parse(r.text); return 'API.SH ' + r.code + ': ' + ((j.error && (j.error.message || j.error)) || j.message || 'request failed'); } catch (e) { return 'API.SH ' + r.code; }
}

/** The main list of a response as rows (the API's CSV output), or a one-row table for single objects. */
function table_(endpoint, params, apiKey) {
  var p = {}; for (var k in params) p[k] = params[k];
  p.output = 'csv';
  var r = fetch_(endpoint, p, apiKey);
  if (r.code < 200 || r.code >= 300) throw new Error(error_(r));
  var rows = Utilities.parseCsv(r.text);
  return { rows: rows.length ? rows : [['(no results)']], credits: r.credits };
}

/**
 * Calls an API.SH endpoint and returns the results as a table.
 * @param {string} endpoint The endpoint path, e.g. "/tiktok/v1/channel".
 * @param {...string} params Parameter names and values in pairs: "username", "nasa".
 * @return A table of results.
 * @customfunction
 */
function APISH(endpoint) {
  if (!endpoint) throw new Error('Pass an endpoint, e.g. =APISH("/tiktok/v1/channel", "username", "nasa")');
  var ep = String(endpoint).trim(); if (ep.indexOf('/') !== 0) ep = '/' + ep;
  var params = {};
  for (var i = 1; i + 1 < arguments.length; i += 2) if (arguments[i] !== '' && arguments[i] != null) params[String(arguments[i])] = arguments[i + 1];
  return table_(ep, params).rows;
}

/** Sidebar: fetch and write the table at the selected cell (or a new sheet). */
function insert(endpoint, params, where) {
  var t = table_(endpoint, params || {});
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet, row = 1, col = 1;
  if (where === 'new') {
    var name = (endpoint.split('/')[1] + ' ' + endpoint.split('/').pop()).slice(0, 80);
    sheet = ss.insertSheet(uniqueName_(ss, name));
  } else {
    sheet = ss.getActiveSheet(); var c = sheet.getActiveCell(); row = c.getRow(); col = c.getColumn();
  }
  var w = 0; t.rows.forEach(function (r) { if (r.length > w) w = r.length; });
  var data = t.rows.map(function (r) { while (r.length < w) r.push(''); return r; });
  sheet.getRange(row, col, data.length, w).setValues(data);
  sheet.getRange(row, col, 1, w).setFontWeight('bold');
  if (where === 'new') sheet.setFrozenRows(1);
  return { rows: data.length - 1, cols: w, credits: t.credits, sheet: sheet.getName() };
}
function uniqueName_(ss, base) { var n = base, i = 2; while (ss.getSheetByName(n)) n = base + ' ' + (i++); return n; }

// Prices and free credits come live from the API's public /pricing (cached an hour), so they never go stale in the add-on.
function live_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('apish_live');
  if (hit) return JSON.parse(hit);
  var out = { prices: {}, free: null };
  try {
    var j = JSON.parse(UrlFetchApp.fetch(API + '/pricing', { muteHttpExceptions: true }).getContentText());
    out.prices = j.prices || {};
    out.free = j.free_monthly_credits || null;
    cache.put('apish_live', JSON.stringify(out), 3600);
  } catch (e) { /* the bundled prices are the fallback */ }
  return out;
}
// Platforms and endpoints come live from the API's public /catalog (cached an hour), so new endpoints show up and
// switched-off ones disappear without a new add-on version. The bundled ENDPOINTS list is the fallback.
function cacheGetBig_(key) {
  var cache = CacheService.getScriptCache(), n = Number(cache.get(key + '_n') || 0);
  if (!n) return null;
  var parts = cache.getAll(Array.apply(null, Array(n)).map(function (_, i) { return key + '_' + i; }));
  var out = '';
  for (var i = 0; i < n; i++) { if (parts[key + '_' + i] == null) return null; out += parts[key + '_' + i]; }
  return out;
}
function cachePutBig_(key, text, seconds) {
  var cache = CacheService.getScriptCache(), size = 90000, put = {}, n = Math.ceil(text.length / size);
  for (var i = 0; i < n; i++) put[key + '_' + i] = text.slice(i * size, (i + 1) * size);
  put[key + '_n'] = String(n);
  try { cache.putAll(put, seconds); } catch (e) { /* too big for the cache: fetched again next time */ }
}
function catalog_() {
  var hit = cacheGetBig_('apish_catalog');
  if (hit) return JSON.parse(hit);
  var res = UrlFetchApp.fetch(API + '/catalog', { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return null;
  var text = res.getContentText();
  cachePutBig_('apish_catalog', text, 3600);
  return JSON.parse(text);
}
function endpoints() {
  var cat = null;
  try { cat = catalog_(); } catch (e) { /* the bundled list is the fallback */ }
  if (!cat || !cat.platforms) {
    var live = live_();
    return ENDPOINTS.map(function (p) {
      return { s: p.s, n: p.n, d: p.d, e: p.e.map(function (e) { var c = live.prices[e.p]; return typeof c === 'number' ? Object.assign({}, e, { c: c }) : e; }) };
    });
  }
  var domains = {};
  ENDPOINTS.forEach(function (p) { domains[p.s] = p.d; });
  return cat.platforms.map(function (p) {
    return { s: p.slug, n: p.name, d: (p.domains && p.domains.length ? p.domains : []).concat(domains[p.slug] || []), e: p.endpoints.map(function (e) { return { p: e.route, n: e.name, c: e.credits }; }) };
  });
}
// One endpoint's parameters, live (cached six hours); the bundled list when the API can't be reached.
function endpointParams(route) {
  var cache = CacheService.getScriptCache(), key = 'apish_ep_' + route.replace(/[^A-Za-z0-9]/g, '_');
  var hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  try {
    var res = UrlFetchApp.fetch(API + '/catalog?route=' + encodeURIComponent(route), { muteHttpExceptions: true });
    if (res.getResponseCode() === 200) {
      var q = (JSON.parse(res.getContentText()).endpoint.params || []).map(function (x) {
        return { k: x.name, r: !!x.required, d: x.description || '', e: x.example == null ? '' : String(x.example), o: x.enum || null };
      });
      try { cache.put(key, JSON.stringify(q), 21600); } catch (e) {}
      return q;
    }
  } catch (e) { /* fall back to the bundled list */ }
  for (var i = 0; i < ENDPOINTS.length; i++) for (var j = 0; j < ENDPOINTS[i].e.length; j++) if (ENDPOINTS[i].e[j].p === route) return ENDPOINTS[i].e[j].q;
  return [];
}
function freeCredits() { var f = live_().free; return f ? f.toLocaleString('en-US') + ' free credits every month' : 'free credits every month'; }
