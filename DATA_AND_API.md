# مدل داده و API

## قواعد عمومی
- شناسه‌ها UUID باشند.
- همه جدول‌ها created_at و updated_at داشته باشند.
- زمان‌ها UTC ذخیره شوند.
- شماره موبایل canonical و unique باشد.
- مبلغ‌ها integer و با واحد مستند ذخیره شوند.
- برای عملیات حساس index و constraint مناسب تعریف شود.

## جداول اصلی پیشنهادی بر اساس سند
- `users`: mobile, name, password_hash, role, status, max_devices
- `child_profiles`: user_id, name, birth_year, avatar
- `sessions`: user_id, device_label, user_agent, ip, refresh_token_hash, last_seen_at, revoked_at
- `otp_codes`: mobile, code_hash, purpose, expires_at, attempts
- `products`: type, title, slug, summary, description, cover_media_id, age_from, age_to, price, compare_at_price, is_free, status, sort_order
- `product_images`: product_id, media_id, sort_order
- `episodes`: product_id, title, sort_order, duration_sec, media_asset_id, is_preview, body_text
- `media_assets`: kind, original_key, hls_prefix, encryption_key_enc, processing_status, size_bytes
- `orders`: code, user_id, total, discount_code_id, status, source, expires_at
- `order_items`: order_id, product_id, unit_price
- `payment_receipts`: order_id, image_media_id, image_hash, card_last4, paid_at, bank_ref, reviewed_by, review_note
- `order_events`: order_id, actor_id, from_status, to_status, note
- `entitlements`: user_id, product_id, source, order_id, starts_at, ends_at, revoked_at
- `listening_progress`: user_id, child_profile_id, episode_id, position_sec, listened_sec, completed_at
- `discount_codes`: code, type, value, max_uses, used_count, expires_at, product_id
- `settings`: key, value
- `audit_logs`: actor_id, action, target_type, target_id, payload

## APIهای اصلی مورد انتظار
Auth:
- `POST /auth/otp/request`
- `POST /auth/otp/verify`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /me`
- `GET /me/sessions`
- `DELETE /me/sessions/{id}`

Catalog:
- `GET /products`
- `GET /products/{slug}`
- `GET /library`

Orders:
- `POST /orders`
- `POST /orders/{id}/receipt`
- `GET /orders`
- `GET /orders/{id}`

Playback:
- `POST /playback/{episodeId}/ticket`
- `GET /playback/key/{assetId}`
- `POST /progress`

Admin:
- `POST /admin/orders/{id}/approve`
- `POST /admin/orders/{id}/reject`
- `POST /admin/entitlements`
- سایر endpointهای CRUD مطابق نقش و مجوز.

## قواعد تراکنشی
- تأیید سفارش و ایجاد entitlement در یک transaction.
- تأیید همزمان توسط دو ادمین باید idempotent باشد.
- تغییر وضعیت سفارش باید order_events تولید کند.
- لغو entitlement نباید تاریخچه مالی را حذف کند.
- هش رسید تکراری هشدار ایجاد کند؛ سیاست مسدودسازی یا اجازه با override ادمین باید تعیین شود.

## قرارداد خطا
ساختار خطا یکنواخت و دارای code پایدار و message فارسی باشد. نمونه کدها: `ORDER_EXPIRED`, `INVALID_OTP`, `PLAYBACK_NOT_ALLOWED`.
