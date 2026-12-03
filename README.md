# نوته (Note)

**العربية**

نوته تطبيق ملاحظات مجاني، من غير حدود ولا اشتراك، بشكل قريب من UpNote. بيشتغل على الويب وأندرويد وويندوز.

- ملاحظاتك بتتحفظ على جهازك. لو دخلت بحساب جوجل، بتتزامن في مساحة التطبيق الخاصة (`drive.appdata`) في Google Drive بتاعك أنت. مفيش سيرفر بتاعنا.
- دفاتر ودفاتر فرعية، وسوم، تثبيت، وصول سريع، سلة، قوالب، جداول، صور ومرفقات، أشكال عرض متعددة، وفتح الملاحظات للقراءة بس افتراضيا.
- ملاحظة: القفل بالرقم السري بيشفّر نص الملاحظة فقط (AES-GCM). العنوان والوسوم مش مشفّرة، وقفل التطبيق قفل شاشة مش تشفير.

## الهيكل
- `web/` الموقع نفسه (HTML/CSS/JS بدون أدوات بناء). ينفع يتنشر على أي استضافة ملفات ثابتة (Cloudflare Pages مثلا).
- `android/` غلاف أندرويد رفيع (Trusted Web Activity) بيفتح الموقع.
- `desktop/` غلاف ويندوز بـ Electron بيفتح الموقع.

## التشغيل والنشر
- الويب: انشر مجلد `web/` كما هو. غيّر `web/config.js` وحط Google OAuth client id بتاعك (نوع Web، والـorigin بتاع موقعك مسموح، والصلاحية `https://www.googleapis.com/auth/drive.appdata`).
- أندرويد: `android/` مشروع Gradle. التوقيع من متغيرات البيئة `NOTE_KEYSTORE` و`NOTE_STORE_PASS` و`NOTE_KEY_ALIAS` و`NOTE_KEY_PASS`. لازم تعمل مفتاح توقيع بتاعك وتحدّث `web/.well-known/assetlinks.json` ببصمته وباسم الحزمة بتاعك.
- ويندوز: في `desktop/`: `npm install` ثم `npx electron-builder --win dir`. الغلاف بيفتح العنوان المكتوب في `main.js`، غيّره لموقعك.

الملفات في `web/.well-known/assetlinks.json` و`web/config.js` فيها قيم خاصة بنسخة المؤلف (بصمة شهادة عامة وclient id عام). استبدلهم بقيمك.

## الترخيص
MIT، شوف ملف `LICENSE`.

---

**English**

Note is a free, unlimited notes app inspired by UpNote. It runs on the web, Android and Windows.

- Notes are stored on your device. If you sign in with Google, they sync to the private app data area (`drive.appdata`) of your own Google Drive. There is no server.
- Notebooks and sub-notebooks, tags, pins, quick access, trash, templates, tables, images and attachments, several list styles, and read-only opening by default.
- Note: the per-note password lock encrypts only the note body (AES-GCM). Titles and tags are not encrypted, and the optional app PIN is a screen lock, not encryption.

## Layout
- `web/` the app itself (plain HTML/CSS/JS, no build step). Host it on any static host (for example Cloudflare Pages).
- `android/` a thin Trusted Web Activity wrapper that opens the site.
- `desktop/` an Electron wrapper for Windows that opens the site.

## Build and deploy
- Web: publish `web/` as is. Set your own Google OAuth client id in `web/config.js` (Web type, your site origin allowed, scope `https://www.googleapis.com/auth/drive.appdata`).
- Android: `android/` is a Gradle project. Signing comes from the environment variables `NOTE_KEYSTORE`, `NOTE_STORE_PASS`, `NOTE_KEY_ALIAS` and `NOTE_KEY_PASS`. Create your own signing key and update `web/.well-known/assetlinks.json` with its fingerprint and your package name.
- Windows: in `desktop/` run `npm install` then `npx electron-builder --win dir`. The wrapper opens the URL set in `main.js`; change it to your site.

`web/config.js` and `web/.well-known/assetlinks.json` hold values for the author's own deployment (a public client id and a public certificate fingerprint). Replace them with yours.

## License
MIT. See `LICENSE`.
