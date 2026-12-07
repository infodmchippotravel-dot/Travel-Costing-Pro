// In-memory stand-in for Firebase Auth + Firestore REST, used only by the local tests.
// Shared by every browser context in one node process, so "laptop" and "phone" see the same cloud.
const DOCS = new Map();      // full doc name -> {name, fields, createTime, updateTime}
const USERS = new Map();     // email -> {localId, password}
let seq = 0;
const now = () => new Date().toISOString();
const J = (route, status, body) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
const err = (route, status, message) => J(route, status, { error: { code: status, message, status: message } });

function scalar(v) {
  if (!v) return undefined;
  for (const k of ['stringValue', 'integerValue', 'doubleValue', 'booleanValue', 'timestampValue']) if (k in v) return k === 'integerValue' ? Number(v[k]) : v[k];
  if ('nullValue' in v) return null;
  return JSON.stringify(v);
}
function match(doc, w) {
  if (!w) return true;
  if (w.compositeFilter) return w.compositeFilter.filters.every(f => match(doc, f));
  const f = w.fieldFilter; if (!f) return true;
  const a = scalar((doc.fields || {})[f.field.fieldPath]), b = scalar(f.value);
  if (a === undefined) return false;
  switch (f.op) { case 'EQUAL': return a === b; case 'GREATER_THAN_OR_EQUAL': return a >= b; case 'GREATER_THAN': return a > b; case 'LESS_THAN': return a < b; case 'LESS_THAN_OR_EQUAL': return a <= b; case 'NOT_EQUAL': return a !== b; default: return true; }
}
function token(uid) { return 'tok.' + uid; }

module.exports = async function (ctx) {
  await ctx.route(/https:\/\/(identitytoolkit|securetoken)\.googleapis\.com\//, async route => {
    const req = route.request(), url = req.url();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    let body = {}; try { body = JSON.parse(req.postData() || '{}'); } catch (e) { const p = new URLSearchParams(req.postData() || ''); body = Object.fromEntries(p); }
    if (/securetoken/.test(url)) { const uid = String(body.refresh_token || body.refreshToken || '').replace(/^ref\./, '') || 'anon'; return J(route, 200, { id_token: token(uid), access_token: token(uid), refresh_token: 'ref.' + uid, expires_in: '3600', user_id: uid, token_type: 'Bearer' }); }
    if (/accounts:signUp/.test(url)) {
      if (body.email) { if (USERS.has(body.email)) return err(route, 400, 'EMAIL_EXISTS'); const localId = 'u' + (++seq); USERS.set(body.email, { localId, password: body.password }); return J(route, 200, { localId, email: body.email, idToken: token(localId), refreshToken: 'ref.' + localId, expiresIn: '3600' }); }
      const localId = 'anon' + (++seq); return J(route, 200, { localId, idToken: token(localId), refreshToken: 'ref.' + localId, expiresIn: '3600' });
    }
    if (/accounts:signInWithPassword/.test(url)) {
      const u = USERS.get(body.email); if (!u) return err(route, 400, 'INVALID_LOGIN_CREDENTIALS'); if (u.password !== body.password) return err(route, 400, 'INVALID_LOGIN_CREDENTIALS');
      return J(route, 200, { localId: u.localId, email: body.email, idToken: token(u.localId), refreshToken: 'ref.' + u.localId, expiresIn: '3600', registered: true });
    }
    return J(route, 200, {});
  });
  await ctx.route(/https:\/\/firestore\.googleapis\.com\//, async route => {
    const req = route.request(), u = new URL(req.url()), m = req.method();
    if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    const auth = req.headers()['authorization'] || '';
    let path = decodeURIComponent(u.pathname).replace(/^\/v1\//, '');
    const root = path.slice(0, path.indexOf('/documents') + '/documents'.length);
    let body = {}; try { body = JSON.parse(req.postData() || '{}'); } catch (e) {}
    if (!/^Bearer tok\./.test(auth)) return err(route, 403, 'PERMISSION_DENIED');
    if (/:runQuery$/.test(path)) {
      const parent = path.replace(/:runQuery$/, ''); const q = body.structuredQuery || {}; const col = (q.from || [{}])[0].collectionId;
      const out = [...DOCS.values()].filter(d => { const rel = d.name.slice(parent.length + 1).split('/'); return rel.length === 2 && rel[0] === col && match(d, q.where); });
      return J(route, 200, out.length ? out.map(document => ({ document, readTime: now() })) : [{ readTime: now() }]);
    }
    if (/:batchGet$/.test(path)) return J(route, 200, (body.documents || []).map(n => DOCS.has(n) ? { found: DOCS.get(n), readTime: now() } : { missing: n, readTime: now() }));
    if (/:commit$/.test(path)) { (body.writes || []).forEach(w => { if (w.update) DOCS.set(w.update.name, { ...w.update, createTime: now(), updateTime: now() }); if (w.delete) DOCS.delete(w.delete); }); return J(route, 200, { commitTime: now() }); }
    const segs = path.slice(root.length + 1).split('/').filter(Boolean);
    if (m === 'GET' && segs.length % 2 === 1) { const pre = path + '/'; return J(route, 200, { documents: [...DOCS.values()].filter(d => d.name.startsWith(pre) && !d.name.slice(pre.length).includes('/')) }); }
    if (m === 'GET') return DOCS.has(path) ? J(route, 200, DOCS.get(path)) : err(route, 404, 'NOT_FOUND');
    if (m === 'DELETE') { DOCS.delete(path); return J(route, 200, {}); }
    if (m === 'PATCH') {
      const old = DOCS.get(path), mask = u.searchParams.getAll('updateMask.fieldPaths');
      const fields = mask.length && old ? { ...old.fields } : {};
      if (mask.length) mask.forEach(k => { if (body.fields && k in body.fields) fields[k] = body.fields[k]; else delete fields[k]; }); else Object.assign(fields, body.fields || {});
      const doc = { name: path, fields, createTime: old ? old.createTime : now(), updateTime: now() }; DOCS.set(path, doc); return J(route, 200, doc);
    }
    if (m === 'POST') { const name = path + '/' + (u.searchParams.get('documentId') || ('d' + (++seq))); const doc = { name, fields: body.fields || {}, createTime: now(), updateTime: now() }; DOCS.set(name, doc); return J(route, 200, doc); }
    return err(route, 400, 'UNSUPPORTED');
  });
};
module.exports.DOCS = DOCS; module.exports.USERS = USERS;
