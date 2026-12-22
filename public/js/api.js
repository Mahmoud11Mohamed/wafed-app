// أدوات مشتركة لصفحات الحساب
async function api(method, url, body) {
  const options = { method, headers: { "X-Requested-With": "fetch" } };
  if (body instanceof Blob) options.body = body;
  else if (body) { options.body = JSON.stringify(body); options.headers["Content-Type"] = "application/json"; }
  let res;
  try { res = await fetch(url, options); } catch (e) { throw { code: "offline" }; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { status: res.status, code: data.error || "server" };
  return data;
}

const $ = id => document.getElementById(id);

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

// رسالة تتغير ترجمتها مع تغيير اللغة
function say(key, isError) {
  const box = $("message");
  box.dataset.i18n = key;
  box.textContent = t(key);
  box.className = isError ? "message error" : "message";
  box.hidden = false;
  box.scrollIntoView({ block: "nearest" });
}
const sayError = e => say("err_" + e.code, true);

async function logout() {
  try { await api("POST", "/api/logout"); location.href = "login.html?lang=" + currentLang; }
  catch (e) { sayError(e); }
}
const goTo = page => location.replace(page + "?lang=" + currentLang);
