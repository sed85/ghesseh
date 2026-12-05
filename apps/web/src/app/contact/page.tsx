'use client';

import { MessageCircle, Send } from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';

export default function ContactPage() {
  const { bankSettings } = usePrototype();
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
        <h1 className="font-story text-3xl text-[#1F5C4A]">تماس و پشتیبانی</h1>
        <p className="mt-3 text-sm leading-8 text-[#6C5E56]">
          برای پیگیری سفارش‌ها، راهنمایی نصب اپلیکیشن روی موبایل یا خرید از طریق پیام‌رسان، از
          طریق کانال‌های رسمی پشتیبانی با ما در ارتباط باشید:
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={bankSettings.eitaaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-[#E8A33D] px-6 text-sm font-extrabold text-[#2B2420]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>پشتیبانی در ایتا</span>
          </a>
          <a
            href={bankSettings.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-6 text-sm font-bold text-white"
          >
            <Send className="h-4 w-4" />
            <span>پشتیبانی در تلگرام</span>
          </a>
        </div>
      </div>
    </div>
  );
}
