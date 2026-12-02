"use client";

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useSidebar } from './SidebarContext'; // Import the custom hook
import {
  HomeIcon,
  Squares2X2Icon,
  ClipboardDocumentCheckIcon,
  ClockIcon,
  CheckCircleIcon,
  CalendarIcon,
  ChartBarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';

const menuItems = [
  { name: 'Início', icon: HomeIcon, href: '/' },
  { name: 'Cadastro', icon: Squares2X2Icon, href: '/cadastro' },
  { name: 'Listagem', icon: ClipboardDocumentCheckIcon, href: '/listagem' },
  { name: 'Check-list', icon: CheckCircleIcon, href: '/check' },
  { name: 'Calendário', icon: CalendarIcon, href: '/calendar' },
  { name: 'Relatório', icon: ChartBarIcon, href: '/relatorio' },
];

const Sidebar = () => {
  const pathname = usePathname();
  const { collapsed, setCollapsed, isMobileMenuOpen, setIsMobileMenuOpen } = useSidebar();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // ✅ CORREÇÃO: Garante que pathname não é nulo antes de usá-lo
    if (pathname) {
      const currentIndex = menuItems.findIndex(item => pathname.startsWith(item.href) && (item.href !== '/' || pathname === '/'));
      if (currentIndex !== -1) setActiveIndex(currentIndex);
    }
  }, [pathname]);

  return (
    <>
      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="Fechar menu de navegação"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-[35] bg-slate-900/30 md:hidden"
        />
      )}
      <aside
        id="app-sidebar"
        className={`fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-slate-200 bg-white transition-[width,transform] duration-300 ease-in-out md:visible md:w-[var(--sidebar-width)] md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : 'invisible -translate-x-full'}`}
      >
        {/* Logo */}
        <div className="h-16 flex-shrink-0 flex items-center px-6 border-b border-slate-200">
          <div className="h-9 w-9 bg-slate-900 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">USF</span>
          </div>
          <AnimatePresence>
            {(!collapsed || isMobileMenuOpen) && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="ml-3 text-lg font-semibold text-slate-800 whitespace-nowrap"
              >
                OdontoSys
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-grow px-3 py-4 overflow-y-auto">
          <div className="relative">
            {menuItems.map((item, index) => (
              <SidebarItem
                key={index}
                item={item}
                isActive={activeIndex === index}
                isCollapsed={collapsed && !isMobileMenuOpen}
                onNavigate={() => setIsMobileMenuOpen(false)}
              />
            ))}
          </div>
        </nav>

        {/* Botão de recolher/expandir (apenas para desktop) */}
        <div className="hidden shrink-0 border-t border-slate-200 px-3 py-4 md:block">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center p-3 hover:bg-slate-100 rounded-lg transition-colors duration-200"
            aria-label="Toggle Sidebar"
          >
            <div className="flex-grow flex items-center">
              {collapsed ? (
                <ChevronRightIcon className="w-5 h-5 text-slate-500 mx-auto" />
              ) : (
                <>
                  <ChevronLeftIcon className="w-5 h-5 text-slate-500" />
                  <span className="ml-4 text-sm font-medium text-slate-600">Recolher</span>
                </>
              )}
            </div>
          </button>
        </div>
      </aside>
    </>
  );
};

// ✅ CORREÇÃO: Adicionada a tipagem para as props do SidebarItem
interface SidebarItemProps {
  item: {
    name: string;
    icon: React.ElementType;
    href: string;
  };
  isActive: boolean;
  isCollapsed: boolean;
  onNavigate: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ item, isActive, isCollapsed, onNavigate }) => {
  const Icon = item.icon;

  return (
    <Link href={item.href} passHref legacyBehavior>
      <motion.a
        onClick={onNavigate}
        className={`group flex items-center my-1 p-3 rounded-lg cursor-pointer transition-colors duration-200 relative ${isCollapsed ? 'justify-center' : ''}`}
      >
        {isActive && (
          <motion.div
            layoutId="active-indicator"
            className="absolute inset-0 bg-sky-100 rounded-lg z-0"
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          />
        )}
        <div className="relative z-10 flex items-center">
          <Icon className={`h-6 w-6 transition-colors duration-200 flex-shrink-0 ${isActive ? 'text-sky-600' : 'text-slate-500 group-hover:text-slate-800'}`} />
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2, delay: 0.1 }}
                className={`ml-4 text-sm font-medium whitespace-nowrap ${isActive ? 'text-sky-700' : 'text-slate-600 group-hover:text-slate-900'}`}
              >
                {item.name}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.a>
    </Link>
  );
};

export default Sidebar;
