/*
 * =================================================================
 * src/components/Header.tsx (Arquivo Corrigido)
 * =================================================================
 * Principais alterações:
 * 1.  Remoção de Importação Desnecessária: O tipo `SidebarContextType` foi removido da importação, pois não é diretamente utilizado e causava um erro de compilação.
 * 2.  Verificação de Pathname: Mantida a verificação para garantir que `pathname` não seja nulo.
 * 3.  Tipagem de Breadcrumbs: Mantida a tipagem explícita para o estado `breadcrumbs`.
 */
"use client";

import React, { useEffect, useState, useContext } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRightOnRectangleIcon, ChevronRightIcon, Bars3Icon } from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import Link from "next/link";
import { SidebarContext } from "./SidebarContext"; 

// --- Type Definitions ---
interface Breadcrumb {
  href: string;
  label: string;
}

const breadcrumbNameMap: { [key: string]: string } = {
  'cadastro': 'Cadastro',
  'listagem': 'Listagem',
  'espera': 'Lista de Espera',
  'check': 'Check-list',
  'calendar': 'Calendário',
  'relatorio': 'Relatório',
};

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
  
  // Explicitly type the context value
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("Header must be used within a SidebarProvider");
  }
  const { setIsMobileMenuOpen, collapsed } = context;

  const [username, setUsername] = useState("Usuário");
  const [breadcrumbs, setBreadcrumbs] = useState<Breadcrumb[]>([]);

  useEffect(() => {
    // Garante que pathname é uma string antes de usar .split()
    const pathSegments = pathname ? pathname.split('/').filter(segment => segment) : [];
    
    const crumbs = pathSegments.map((segment, index) => {
      const href = '/' + pathSegments.slice(0, index + 1).join('/');
      return {
        href,
        label: breadcrumbNameMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1),
      };
    });
    setBreadcrumbs([{ href: '/', label: 'Início' }, ...crumbs]);
  }, [pathname]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("http://10.95.40.216:8000/usuarios/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setUsername(data.username || "Usuário");
        }
      } catch (error) {
        console.error("Erro ao buscar dados do usuário:", error);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch("http://10.95.40.216:8000/logout", {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        router.push("/login");
      }
    } catch (error) {
      console.error("Erro durante o logout:", error);
    }
  };

  const headerStyle: React.CSSProperties = {
    left: collapsed ? '5rem' : '16rem',
    width: collapsed ? 'calc(100% - 5rem)' : 'calc(100% - 16rem)',
    transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  };

  return (
    <header
      className="fixed top-0 z-30 flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-xl sm:px-6"
      style={headerStyle}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 rounded-full text-slate-500 hover:bg-slate-100 md:hidden"
          aria-label="Open sidebar"
        >
          <Bars3Icon className="h-6 w-6" />
        </button>
        <div className="flex-1 min-w-0 hidden md:block">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center text-sm font-medium text-slate-500 overflow-hidden whitespace-nowrap">
              {breadcrumbs.map((crumb, index) => (
                <li key={crumb.href} className="flex items-center min-w-0">
                  <Link
                    href={crumb.href}
                    className={`truncate transition-colors hover:text-slate-900 ${index === breadcrumbs.length - 1 ? 'text-slate-800' : ''}`}
                  >
                    {crumb.label}
                  </Link>
                  {index < breadcrumbs.length - 1 && (
                    <ChevronRightIcon className="mx-1 h-4 w-4 flex-shrink-0 text-slate-400" />
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
      <div className="flex flex-shrink-0 items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="truncate text-sm font-medium text-slate-700">{username}</p>
            <p className="text-xs text-slate-500">Online</p>
          </div>
          <img
            src="/icon.png"
            alt="Avatar do Usuário"
            className="h-9 w-9 rounded-full border-2 border-slate-200"
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://placehold.co/36x36/e2e8f0/64748b?text=U'; }}
          />
        </div>
        <div className="h-6 w-px bg-slate-200 hidden sm:block" />
        <motion.button
          onClick={handleLogout}
          className="p-2 rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-500"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          title="Sair"
        >
          <ArrowRightOnRectangleIcon className="h-6 w-6" />
        </motion.button>
      </div>
    </header>
  );
};

export default Header;
