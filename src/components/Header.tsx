"use client";

import { BellIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline'; // Importando ícones corretos da v2

const Header = () => {
  return (
    <header className="fixed top-0 left-0 w-full h-16 bg-gradient-to-r from-blue-700 to-blue-500 shadow-lg flex items-center justify-between px-8 z-10">
      <div className="text-2xl font-bold text-white">
        Universidade São Francisco
      </div>
      <div className="flex items-center space-x-6">
        <span className="text-white font-medium">Usuário</span>
        <img
          src="/icon.png" // Substitua por um avatar real se necessário
          alt="Profile"
          className="h-10 w-10 rounded-full border-2 border-white"
        />
        <BellIcon className="h-6 w-6 text-white hover:text-gray-300 cursor-pointer transition-colors duration-200" />
        <ArrowRightOnRectangleIcon className="h-6 w-6 text-white hover:text-gray-300 cursor-pointer transition-colors duration-200" />
      </div>
    </header>
  );
};

export default Header;
