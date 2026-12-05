import { INITIAL_ORDERS } from '@/lib/mockData';
import OrderStatusPage from './OrderStatusClient';

export function generateStaticParams() {
  const existing = INITIAL_ORDERS.map((o) => o.id);
  const future = Array.from({ length: 30 }, (_, i) => `ord-${1043 + i}`);
  return Array.from(new Set([...existing, ...future])).map((id) => ({ id }));
}

export default function Page() {
  return <OrderStatusPage />;
}
