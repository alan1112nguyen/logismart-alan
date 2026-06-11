import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LogiSmart — Shipment Collaboration & Logistics OS',
  description: 'Enterprise Logistics Operating System. Every shipment is a collaborative workspace combining Slack, Notion, and Flexport.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-slate-950 text-slate-100 antialiased overflow-hidden h-screen w-screen">
        {children}
      </body>
    </html>
  );
}
