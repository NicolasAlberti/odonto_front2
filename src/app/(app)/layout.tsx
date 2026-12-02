import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider } from '@/components/SidebarContext';
import ClientLayout from '@/components/ClientLayout';

export const metadata: Metadata = {
  title: 'OdontoSys USF',
  description: 'Sistema de Gerenciamento Clínico Odontológico',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="h-full overflow-hidden"> {/* Impede o scroll no body */}
        <SidebarProvider>
          <ClientLayout>{children}</ClientLayout>
        </SidebarProvider>
      </body>
    </html>
  );
}
