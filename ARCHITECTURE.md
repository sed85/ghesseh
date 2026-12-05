# معماری فنی

## نمای کلان
یک کدبیس وب برای سایت و PWA، بک‌اند ماژولار، دیتابیس رابطه‌ای، صف پردازش و فضای ذخیره‌سازی خصوصی رسانه.

## فناوری‌های پیشنهادی مرجع
- Frontend: Next.js App Router, TypeScript, Tailwind CSS, PWA
- Backend: NestJS یا Laravel؛ هنوز تصمیم نهایی ثبت نشده است.
- Database: PostgreSQL 16
- Cache/Queue: Redis + BullMQ در صورت انتخاب NestJS
- Media: S3-compatible storage داخل ایران یا MinIO خودمیزبان
- Processing: FFmpeg worker
- Web server: Nginx
- Deployment: Docker Compose روی VPS داخل ایران
- Player: hls.js و HLS native fallback در Safari

## مرزبندی ماژول‌ها
- Identity & Access
- Users & Child Profiles
- Catalog & Products
- Media Assets & Processing
- Playback & Entitlements
- Orders & Receipts
- Discounts
- Admin & Audit
- Notifications
- Settings
- Listening Progress

## اصول معماری
- منطق کسب‌وکار در لایه سرویس/دامنه باشد؛ UI مستقیماً قوانین مالی یا دسترسی را پیاده نکند.
- دسترسی به رسانه فقط از مسیر مجاز و بلیت کوتاه‌عمر انجام شود.
- تأیید سفارش و اعطای دسترسی در یک تراکنش اتمیک انجام شود.
- سرویس پیامک، پرداخت و ذخیره‌سازی پشت interface/adapter قرار گیرند تا تعویض‌پذیر باشند.
- تمام secrets از environment variables خوانده شوند.
- API دارای نسخه `/api/v1` باشد.
- زمان در DB به UTC و نمایش بر اساس Asia/Tehran باشد.
- همه مبلغ‌ها در DB integer و با واحد واحد مشخص ذخیره شوند؛ قرارداد ریال/تومان باید پیش از migration نهایی حل شود.
- هیچ وابستگی runtime خارجی برای کارکرد حیاتی سیستم مجاز نیست.

## محیط‌ها
- Development: سرویس‌های محلی Docker و OTP قابل مشاهده در log توسعه؛ هرگز در production.
- Staging: سرور تست داخلی با داده آزمایشی.
- Production: VPS و object storage داخل ایران، secrets مستقل، بکاپ و مانیتورینگ فعال.

## استقرار
یک دستور برای بالا آوردن محیط توسعه از طریق Docker Compose فراهم شود. دستور دقیق، migration، seed، backup و restore در README مخزن ثبت شود.
