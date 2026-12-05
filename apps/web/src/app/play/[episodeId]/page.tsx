import { MOCK_PRODUCTS } from '@/lib/mockData';
import AudioPlayerPage from './PlayerClient';

export function generateStaticParams() {
  return MOCK_PRODUCTS.flatMap((p) => p.episodes.map((ep) => ({ episodeId: ep.id })));
}

export default function Page() {
  return <AudioPlayerPage />;
}
