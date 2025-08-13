"use client";

import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import { SidebarContext } from './SidebarContext';
import Header from './Header'; // O Header é necessário para o layout

interface SidebarMarginWrapperProps {
  children: React.ReactNode;
}

const SidebarMarginWrapper: React.FC<SidebarMarginWrapperProps> = ({ children }) => {
  const context = useContext(SidebarContext);

  // ✅ CORREÇÃO: Verifica se o contexto foi encontrado antes de usá-lo.
  if (!context) {
    throw new Error('SidebarMarginWrapper must be used within a SidebarProvider');
  }

  const { collapsed } = context;

  return (
    // O container animado que se ajusta à sidebar.
    // 'relative' é crucial para posicionar o header 'absolute' dentro dele.
    <motion.div
      className="relative flex-1 h-screen min-w-0"
      animate={{ marginLeft: collapsed ? '5rem' : '16rem' }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      {/* Wrapper para o Header que o torna 'fixed' dentro do container animado.
          Ele fica no topo e ocupa toda a largura do seu pai.
      */}
      <div className="absolute top-0 left-0 right-0 z-30">
        <Header />
      </div>
      
      {/* Container para o conteúdo principal e o rodapé.
          'pt-16' (padding-top: 4rem) cria espaço para o Header posicionado de forma absoluta.
          'flex-col' e 'h-full' garantem que o rodapé fique no final.
      */}
      <div className="flex flex-col h-full pt-16">
        {/* A área de conteúdo principal agora é a única parte rolável. */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>

        {/* O Footer é empurrado para o final pelo layout flex. */}
        <footer className="flex-shrink-0 border-t border-slate-200 bg-white py-4 px-6 text-center text-sm text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} UNIVERSIDADE SÃO FRANCISCO. Todos os direitos reservados.
          </p>
        </footer>
      </div>
    </motion.div>
  );
};

export default SidebarMarginWrapper;
