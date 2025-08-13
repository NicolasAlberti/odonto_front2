/*
 * =================================================================
 * src/components/Footer.tsx (Novo Arquivo)
 * =================================================================
 * Principais características:
 * 1.  Componente Dedicado: O footer foi extraído para seu próprio componente para gerenciar seu estado e estilo de forma isolada.
 * 2.  Contexto da Sidebar: Usa `useSidebar` para saber se o menu está recolhido e se ajustar dinamicamente.
 * 3.  Posicionamento Fixo: Utiliza `fixed bottom-0 z-30` para se fixar na parte inferior da tela, acima de outros conteúdos.
 * 4.  Largura e Posição Dinâmicas: Assim como o Header, calcula sua `width` e `left` para se alinhar perfeitamente com a sidebar.
 */
"use client";

import React from 'react';
import { useSidebar } from './SidebarContext';

const Footer = () => {
    const { collapsed } = useSidebar();

    const footerStyle = {
        left: collapsed ? '5rem' : '16rem',
        width: collapsed ? 'calc(100% - 5rem)' : 'calc(100% - 16rem)',
        transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    };

    return (
        <footer
            className="fixed bottom-0 z-30 text-center py-4 px-6 text-sm text-slate-500 bg-white border-t border-slate-200"
            style={footerStyle}
        >
            <p>
                &copy; {new Date().getFullYear()} UNIVERSIDADE SÃO FRANCISCO. Todos os direitos reservados.
            </p>
        </footer>
    );
};

export default Footer;
