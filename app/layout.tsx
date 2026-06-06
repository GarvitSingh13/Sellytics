import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: 'Sellytics — Data-Driven Decisions for E-Commerce Sellers',
  description:
    'Sellytics helps e-commerce sellers track profit, analyze product performance, and make smarter business decisions with real-time insights.',
  keywords: ['ecommerce', 'profit calculator', 'sellytics', 'dropshipping analytics', 'product management'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <Providers>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#1a1a2e',
                color: '#f1f0ff',
                border: '1px solid rgba(124,58,237,0.3)',
                borderRadius: '12px',
                fontSize: '14px',
              },
              success: {
                iconTheme: { primary: '#10b981', secondary: '#0f0f1a' },
              },
              error: {
                iconTheme: { primary: '#f43f5e', secondary: '#0f0f1a' },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
