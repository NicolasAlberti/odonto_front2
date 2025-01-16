// src/app/login/layout.tsx

import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Login - Sistema de Gerenciamento de Equipamentos',
  description: 'Faça login para acessar o sistema de gerenciamento de equipamentos odontológicos',
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
        <body className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-800 to-blue-600 backdrop-blur-md border-r border-blue-400 overflow-hidden">
          <div className="w-full h-full flex items-center justify-center">
          {children}
        </div>
      </body>
    </html>
  );
}
