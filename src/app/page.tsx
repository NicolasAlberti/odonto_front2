"use client"; // Adiciona essa linha no topo para habilitar o uso de hooks

import { useState } from 'react';
import {
  ClipboardDocumentCheckIcon,
  ClockIcon,
  UserGroupIcon,
  DocumentIcon,
  MagnifyingGlassIcon,
  FolderOpenIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { FaSearch } from 'react-icons/fa';

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');

  const menuItems = [
    { name: 'Encaminhamentos', icon: ClipboardDocumentCheckIcon, href: '/encaminhamentos' },
    { name: 'Histórico de Encaminhamentos', icon: ClockIcon, href: '/historico' },
    { name: 'Lista de Pacientes', icon: UserGroupIcon, href: '/lista-pacientes' },
    { name: 'Solicitações de Paciente', icon: DocumentIcon, href: '/solicitacoes' },
    { name: 'Verificar Solicitações', icon: MagnifyingGlassIcon, href: '/verificar-solicitacoes' },
    { name: 'Vínculos Ativos', icon: FolderOpenIcon, href: '/vinculos-ativos' },
  ];

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-blue-600">Bem-vindo ao Sistema de Atendimentos Clínicos da Universidade São Francisco</h1>

        <div className="relative mb-8 max-w-lg mx-auto">
          <input
            type="text"
            placeholder="Buscar páginas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full py-3 px-4 pl-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <FaSearch className="absolute left-3 top-3.5 text-gray-500" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 text-center">
          {filteredItems.map((item, index) => (
            <Link
              key={index}
              href={item.href}
              className="block p-8 bg-white rounded-lg shadow-lg transform transition-transform duration-300 hover:scale-105 hover:shadow-2xl"
            >
              <div className="text-blue-600 mb-4">
                <item.icon className="h-12 w-12 mx-auto" />
              </div>
              <h2 className="text-2xl font-semibold text-blue-600 mb-4">{item.name}</h2>
              <p className="text-gray-600">Clique para acessar {item.name}.</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
