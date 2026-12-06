# ثبت تصمیمات فنی و محصولی

وضعیت هر مورد: `CONFIRMED` یعنی در سند مبنا صریح است؛ `PROPOSED` یعنی پیشنهاد اجرایی است و نیاز به تأیید دارد.

| شناسه | موضوع | تصمیم/قاعده | وضعیت |
|---|---|---|---|
| D-001 | محدوده MVP | فازهای ۱ تا ۳ (با پیش‌نیاز اعتبارسنجی طراحی در فاز ۰) | CONFIRMED |
| D-002 | کلاینت | Next.js + TypeScript + Tailwind + PWA | CONFIRMED |
| D-003 | بک‌اند | NestJS + TypeScript (معماری ماژولار) | CONFIRMED |
| D-004 | دیتابیس | PostgreSQL 16 | CONFIRMED |
| D-005 | Queue | Redis + BullMQ | CONFIRMED |
| D-006 | استقرار | Docker Compose روی VPS داخل ایران | CONFIRMED |
| D-007 | رسانه | HLS AES-128، قطعات ۶ ثانیه‌ای | CONFIRMED |
| D-008 | محدودیت دستگاه | پیش‌فرض دو دستگاه همزمان | CONFIRMED DEFAULT |
| D-009 | پخش همزمان | یک stream همزمان برای هر حساب | CONFIRMED |
| D-010 | پول | ذخیره عدد صحیح (BIGINT) به ریال در PostgreSQL؛ نمایش و محاسبه کاربرپسند به تومان با اعداد فارسی | CONFIRMED |
| D-011 | ذخیره‌سازی | MinIO در توسعه (Docker)؛ S3-compatible ایرانی در staging/production پشت Storage Adapter | CONFIRMED |
| D-012 | پیامک | پنل ایرانی با pattern؛ adapter قابل تعویض | CONFIRMED PRINCIPLE; provider open |
| D-013 | پرداخت | کارت‌به‌کارت دستی در MVP | CONFIRMED |
| D-014 | دسترسی | پیش‌فرض دائمی؛ دوره‌ها امکان expiry | CONFIRMED DEFAULT |
| D-015 | تاریخ/زمان | ذخیره UTC و نمایش Asia/Tehran شمسی | CONFIRMED |
| D-016 | پیش‌نمونه فاز ۰ | اجرای فاز ۰ (Interactive Visual Prototype) با Next.js + Tailwind و داده آزمایشی پیش از فاز ۱؛ بدون وابستگی به Docker/DB/Redis | CONFIRMED |
| D-017 | تفکیک مجوز Support و Owner و ورود کاربر پیش‌ساخته | مرز دقیق دسترسی‌های Support/Owner در بک‌اند؛ کاربر ایجادشده توسط ادمین در اولین ورود با OTP رمز خود را تعیین می‌کند | CONFIRMED |
| D-018 | فایل APK آزمایشی فاز ۰ | با تأیید صریح کاربر، یک بسته APK آزمایشی اندروید از پیش‌نمونه فاز ۰ با Capacitor جهت بررسی روی گوشی آماده شود؛ اپ نیتیو عملیاتی با FLAG_SECURE همچنان در فاز ۴ باقی می‌ماند | CONFIRMED (SCOPE ADDITION FOR PHASE 0 PREVIEW) |
| D-019 | پولی بودن پیش‌فرض همه قصه‌ها | تمامی قصه‌ها و پک‌ها به‌صورت پیش‌فرض پولی (`is_free = false`) هستند و هیچ قصه‌ای به‌طور پیش‌فرض رایگان نیست، مگر مواردی که ادمین (`Owner`) صریحاً در پنل مدیریت به‌عنوان رایگان علامت‌گذاری کند | CONFIRMED |

## قواعد ثبت تصمیم جدید
هر تصمیم جدید باید شامل زمینه، گزینه‌ها، انتخاب، دلیل، پیامدها، تاریخ و تأییدکننده باشد. تغییر تصمیم‌های CONFIRMED فقط با ثبت تغییر دامنه مجاز است.
