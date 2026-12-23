// صفحتا تسجيل الدخول وإنشاء الحساب
const form = $("form"); // بيجيب الفورم من الصفحة ويخزنه في متغير اسمه form
form.addEventListener("submit", async event => { // بيراقب حدث إرسال الفورم (submit) لما المستخدم يدوس على زرار الإرسال.
  event.preventDefault();
  const button = form.querySelector("button");
  button.disabled = true;
  try { // بيحاول ينفذ الكود اللي جواه، ولو حصل أي خطأ بينتقل للـ catch
    const data = await api("POST", form.dataset.endpoint, Object.fromEntries(new FormData(form))); // بيبعت بيانات الفورم للخادم باستخدام دالة api، وبيحفظ الرد في متغير اسمه data
    goTo(data.role === "admin" ? "admin.html" : "dashboard.html");
  } catch (e) { // لو حصل خطأ أثناء إرسال البيانات أو استقبال الرد، بينفذ الكود اللي جواه
    sayError(e);
    button.disabled = false;
  }
});
startLanguage();
