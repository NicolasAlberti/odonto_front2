// src/app/login/layout.tsx
import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Login | Sistema de Odontologia USF',
  description: 'Acesse o sistema de agendamentos clínicos de Odontologia da Universidade São Francisco.',
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex items-center justify-center p-4 bg-slate-100">
        {/* Animated Gradient Background */}
        <div className="fixed inset-0 -z-10 overflow-hidden">
            <div className="absolute top-0 -left-4 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob"></div>
            <div className="absolute top-0 -right-4 w-96 h-96 bg-emerald-300 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-20 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob animation-delay-4000"></div>
        </div>
        
        {/* Main Content */}
        <div className="w-full h-full flex items-center justify-center">
          {children}
        </div>
      </body>
    </html>
  );
}
