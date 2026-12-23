// أدوات مشتركة لصفحات الحساب
async function api(method, url, body) {
  const options = { method, headers: { "X-Requested-With": "fetch" } }; 
  if (body instanceof Blob) options.body = body;
  else if (body) { options.body = JSON.stringify(body); options.headers["Content-Type"] = "application/json"; } // إرسال البيانات كـ JSON إذا كانت موجودة
  let res; // محاولة إرسال الطلب إلى الخادم، وإذا فشل بسبب عدم الاتصال بالإنترنت، سيتم رمي خطأ "offline"
  try { res = await fetch(url, options); } catch (e) { throw { code: "offline" }; } // في حال فشل الطلب بسبب عدم الاتصال بالإنترنت
  const data = await res.json().catch(() => ({})); // محاولة قراءة الاستجابة كـ JSON، وإذا فشل، سيتم استخدام كائن فارغ
  if (!res.ok) throw { status: res.status, code: data.error || "server" };
  return data;
}
const $ = id => document.getElementById(id); // اختصار للحصول على عنصر DOM بواسطة المعرف

function el(tag, text, cls) { // إنشاء عنصر DOM جديد مع نص وفئة اختيارية
  const n = document.createElement(tag); // إنشاء عنصر جديد من نوع tag
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

// رسالة تتغير ترجمتها مع تغيير اللغة
function say(key, isError) { // عرض رسالة للمستخدم، مع دعم الترجمة
  const box = $("message"); // الحصول على عنصر DOM لعرض الرسائل
  box.dataset.i18n = key; // تعيين مفتاح الترجمة للرسالة
  box.textContent = t(key); // تعيين نص الرسالة بعد الترجمة
  box.className = isError ? "message error" : "message"; // 
  box.hidden = false; 
  box.scrollIntoView({ block: "nearest" });// تمرير الرسالة إلى العرض
}
const sayError = e => say("err_" + e.code, true); // عرض رسالة خطأ للمستخدم بناءً على رمز الخطأ

async function logout() { // تسجيل الخروج من الحساب
  try { await api("POST", "/api/logout"); location.href = "login.html?lang=" + currentLang; }
  catch (e) { sayError(e); }
}
const goTo = page => location.replace(page + "?lang=" + currentLang); // الانتقال إلى صفحة أخرى مع الحفاظ على اللغة الحالية
