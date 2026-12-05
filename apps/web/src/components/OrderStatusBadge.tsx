'use client';

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Hourglass,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { OrderStatus } from '@/types/domain';

const STATUS_META: Record<
  OrderStatus,
  { label: string; className: string; Icon: typeof Clock }
> = {
  pending_payment: {
    label: 'در انتظار پرداخت و ارسال فیش',
    className: 'bg-[#FDF2DD] text-[#8E5608] border-[#E8A33D]/50',
    Icon: Clock,
  },
  pending_review: {
    label: 'در انتظار بررسی ادمین',
    className: 'bg-[#E5F0EC] text-[#1F5C4A] border-[#1F5C4A]/30',
    Icon: Hourglass,
  },
  approved: {
    label: 'تأیید شده و فعال',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'فیش رد شده',
    className: 'bg-rose-50 text-rose-800 border-rose-300',
    Icon: XCircle,
  },
  expired: {
    label: 'منقضی شده',
    className: 'bg-stone-100 text-stone-700 border-stone-300',
    Icon: AlertCircle,
  },
  refunded: {
    label: 'مسترد شده',
    className: 'bg-amber-50 text-amber-900 border-amber-300',
    Icon: RotateCcw,
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${meta.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
