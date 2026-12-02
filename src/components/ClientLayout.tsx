/*
 * =================================================================
 * src/components/ClientLayout.tsx (Arquivo Corrigido)
 * =================================================================
 * Principais alterações:
 * 1.  Verificação de Contexto: Adicionada uma verificação para garantir que `SidebarContext` não seja `undefined` antes de seu uso.
 * 2.  Lançamento de Erro: Se o contexto não for encontrado, um erro é lançado para indicar que o componente está sendo usado fora do seu provedor.
 * 3.  Importação do Footer: O novo componente Footer foi importado.
 * 4.  Renderização do Footer: O `<Footer />` agora é renderizado no layout principal.
 * 5.  Padding Inferior: Adicionado `pb-14` ao `motion.div` para criar espaço para o novo footer fixo, evitando que ele cubra o conteúdo.
 */
"use client";

import React, { useContext } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer'; // <-- Importado
import { SidebarContext } from './SidebarContext';

const ClientLayout = ({ children }: { children: React.ReactNode }) => {
  const context = useContext(SidebarContext);

  // ✅ CORREÇÃO: Verifica se o contexto foi encontrado
  if (context === undefined) {
    throw new Error('ClientLayout deve ser usado dentro de um SidebarProvider');
  }

  const { collapsed } = context;

  return (
    <div className={`flex h-full w-full bg-slate-50 [--sidebar-width:0rem] ${collapsed ? 'md:[--sidebar-width:5rem]' : 'md:[--sidebar-width:16rem]'}`}>
      <Sidebar />
      <Header />
      <Footer /> {/* <-- Renderizado aqui */}

      {/* Container principal ajustado com padding superior e inferior */}
      <div className="ml-[var(--sidebar-width)] flex h-full min-w-0 flex-1 flex-col pb-14 pt-16 transition-[margin-left] duration-300 ease-in-out">
        {/* Área de scroll para o conteúdo principal */}
        <main className="flex-grow overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>

        {/* O footer foi movido para seu próprio componente fixo */}
      </div>
    </div>
  );
};

export default ClientLayout;
