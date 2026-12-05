import { MOCK_PRODUCTS } from '@/lib/mockData';
import ProductDetailsPage from './ProductDetailsClient';

export function generateStaticParams() {
  return MOCK_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default function Page() {
  return <ProductDetailsPage />;
}
