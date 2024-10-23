"use client"; // Necessário para habilitar o uso de hooks

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  ClipboardDocumentCheckIcon,
  ClockIcon,
  UserGroupIcon,
  DocumentIcon,
  MagnifyingGlassIcon,
  FolderOpenIcon,
  HomeIcon,
  Squares2X2Icon, // Ícone do Dashboard
} from '@heroicons/react/24/outline';
import Link from 'next/link';

const Sidebar = () => {
  const pathname = usePathname(); // Obtem a rota atual
  const [activeIndex, setActiveIndex] = useState(0);

  const menuItems = [
    { name: 'Início', icon: <HomeIcon className="h-6 w-6" />, href: '/' },
    { name: 'Cadastro', icon: <Squares2X2Icon className="h-6 w-6" />, href: '/cadastro' },
    { name: 'Listagem', icon: <ClipboardDocumentCheckIcon className="h-6 w-6" />, href: '/listagem' },
    { name: 'Lista de Espera', icon: <ClockIcon className="h-6 w-6" />, href: '/espera' },
   // { name: 'Encaminhamentos', icon: <ClipboardDocumentCheckIcon className="h-6 w-6" />, href: '/encaminhamentos' },
   // { name: 'Histórico de Encaminhamentos', icon: <ClockIcon className="h-6 w-6" />, href: '/historico' },
  //  { name: 'Lista de Pacientes', icon: <UserGroupIcon className="h-6 w-6" />, href: '/lista-pacientes' },
    //{ name: 'Solicitações de Paciente', icon: <DocumentIcon className="h-6 w-6" />, href: '/solicitacoes' },
   // { name: 'Verificar Solicitações', icon: <MagnifyingGlassIcon className="h-6 w-6" />, href: '/verificar-solicitacoes' },
   // { name: 'Vínculos Ativos', icon: <FolderOpenIcon className="h-6 w-6" />, href: '/vinculos-ativos' },
    { name: 'Check-list', icon: <FolderOpenIcon className="h-6 w-6" />, href: '/check' },
    { name: 'Calendário', icon: <FolderOpenIcon className="h-6 w-6" />, href: '/calendar' },
  //  { name: 'Dashboard', icon: <Squares2X2Icon className="h-6 w-6" />, href: '/dashboard' }, // Adicionado o Dashboard
  ];

  useEffect(() => {
    // Atualiza o índice ativo com base na rota atual
    const currentIndex = menuItems.findIndex(item => item.href === pathname);
    if (currentIndex !== -1) {
      setActiveIndex(currentIndex); 
    }
  }, [pathname]); // Executa toda vez que a rota mudar

  return (
    <div className="fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-blue-700 to-blue-500 shadow-xl">
      <div className="flex items-center justify-center mt-8">
        <h1 className="text-2xl font-bold text-white">Minha App</h1>
      </div>
      <nav className="mt-10">
        {menuItems.map((item, index) => (
          <Link
            href={item.href}
            key={index}
            className={`flex items-center p-4 my-2 text-white transition-colors duration-200 hover:bg-blue-800 hover:bg-opacity-75 ${
              activeIndex === index ? 'bg-blue-900 bg-opacity-90' : 'bg-blue-600 bg-opacity-60'
            } rounded-lg`}
            onClick={() => setActiveIndex(index)}
          >
            <div className="mr-4">{item.icon}</div>
            <span className="font-medium">{item.name}</span>
            {activeIndex === index && (
              <div className="ml-auto h-full w-1 bg-white rounded-l-lg"></div>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
