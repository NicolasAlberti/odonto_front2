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
import { motion } from 'framer-motion';
import { SidebarContext } from './SidebarContext';

const ClientLayout = ({ children }: { children: React.ReactNode }) => {
  const context = useContext(SidebarContext);

  // ✅ CORREÇÃO: Verifica se o contexto foi encontrado
  if (context === undefined) {
    throw new Error('ClientLayout deve ser usado dentro de um SidebarProvider');
  }

  const { collapsed } = context;

  return (
    <div className="flex h-full w-full bg-slate-50">
      <Sidebar />
      <Header />
      <Footer /> {/* <-- Renderizado aqui */}

      {/* Container principal ajustado com padding superior e inferior */}
      <motion.div
        className="flex flex-col flex-1 min-w-0 h-full pt-16 pb-14" // <-- Adicionado pb-14
        animate={{ marginLeft: collapsed ? '5rem' : '16rem' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Área de scroll para o conteúdo principal */}
        <main className="flex-grow overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>

        {/* O footer foi movido para seu próprio componente fixo */}
      </motion.div>
    </div>
  );
};

export default ClientLayout;
