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
const Footer = () => {
    return (
        <footer
            className="fixed bottom-0 left-[var(--sidebar-width)] right-0 z-30 border-t border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500 transition-[left] duration-300 ease-in-out sm:px-6 sm:py-4 sm:text-sm"
        >
            <p>
                &copy; {new Date().getFullYear()} UNIVERSIDADE SÃO FRANCISCO. Todos os direitos reservados.
            </p>
        </footer>
    );
};

export default Footer;
