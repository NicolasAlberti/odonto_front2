"use client";

import { useState, useEffect, useContext } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { SidebarContext } from './SidebarContext';
import {
  HomeIcon,
  Squares2X2Icon,
  ClipboardDocumentCheckIcon,
  ClockIcon,
  CheckCircleIcon,
  CalendarIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

const menuItems = [
  { name: 'Início', icon: <HomeIcon className="h-6 w-6" />, href: '/' },
  { name: 'Cadastro', icon: <Squares2X2Icon className="h-6 w-6" />, href: '/cadastro' },
  { name: 'Listagem', icon: <ClipboardDocumentCheckIcon className="h-6 w-6" />, href: '/listagem' },
  { name: 'Lista de Espera', icon: <ClockIcon className="h-6 w-6" />, href: '/espera' },
  { name: 'Check-list', icon: <CheckCircleIcon className="h-6 w-6" />, href: '/check' },
  { name: 'Calendário', icon: <CalendarIcon className="h-6 w-6" />, href: '/calendar' },
  { name: 'Relatório', icon: <ChartBarIcon className="h-6 w-6" />, href: '/relatorio' },
];

const Sidebar = () => {
  const pathname = usePathname();
  const { collapsed, setCollapsed } = useContext(SidebarContext);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    setCollapsed(pathname === '/');
    const currentIndex = menuItems.findIndex(item => item.href === pathname);
    if (currentIndex !== -1) setActiveIndex(currentIndex);
  }, [pathname, setCollapsed]);

  return (
    <motion.div
      initial={{ x: -350 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', stiffness: 80 }}
      className={`fixed top-0 left-0 h-full shadow-lg transition-all duration-300
        ${collapsed ? 'w-20' : 'w-64'} 
        bg-gradient-to-b from-blue-800 to-blue-600 backdrop-blur-md border-r border-blue-400`}
    >
      <div className="flex items-center justify-between mt-8 px-4">
        {!collapsed && (
          <h1 className="text-2xl font-extrabold text-blue-300 tracking-wider">
            ☆ Minha App ☆
          </h1>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-blue-300 focus:outline-none text-2xl"
          aria-label="Toggle Sidebar"
        >
          {collapsed ? '⇨' : '⇦'}
        </button>
      </div>
      <nav className="mt-10 relative">
        {menuItems.map((item, index) => (
          <Link href={item.href} key={index} passHref legacyBehavior>
            <motion.div
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => setActiveIndex(index)}
              whileHover={{ scale: 1.1, rotateZ: 3 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center my-3 mx-2 p-3 rounded-xl cursor-pointer 
                          transition-transform 
                          ${activeIndex === index 
                              ? 'bg-blue-800 bg-opacity-70 shadow-inner' 
                              : 'bg-black bg-opacity-40'} 
                          ${collapsed ? 'justify-center' : 'justify-start'} 
                          relative`}
            >
              <div className="text-blue-300">{item.icon}</div>
              {!collapsed && (
                <span className="ml-4 text-blue-200 font-semibold">
                  {item.name}
                </span>
              )}
              <AnimatePresence>
              {collapsed && hoveredIndex === index && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white rounded-md shadow-md whitespace-nowrap text-sm z-50"
              >
                {item.name}
              </motion.div>

                )}
              </AnimatePresence>
            </motion.div>
          </Link>
        ))}
      </nav>
    </motion.div>
  );
};

export default Sidebar;
