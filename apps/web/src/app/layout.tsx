import type { Metadata, Viewport } from 'next';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import '@fontsource/lalezar/400.css';
import './globals.css';
import { PrototypeProvider } from '@/context/PrototypeContext';
import { AppShell } from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'آوای قصه | پک‌های قصه صوتی کودک و خانواده',
  description:
    'پلتفرم امن و خانوادگی فروش و پخش قصه‌های صوتی کودکانه با فضای اختصاصی والدین و کودکان',
};

export const viewport: Viewport = {
  themeColor: '#1F5C4A',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-[#FBF6EE] text-[#2B2420] selection:bg-[#E8A33D]/30">
        <PrototypeProvider>
          <AppShell>{children}</AppShell>
        </PrototypeProvider>
      </body>
    </html>
  );
}
