"use client";

import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import { SidebarContext } from './SidebarContext';

interface SidebarMarginWrapperProps {
  children: React.ReactNode;
}

const SidebarMarginWrapper: React.FC<SidebarMarginWrapperProps> = ({ children }) => {
  const { collapsed } = useContext(SidebarContext);

  return (
    <motion.div
      style={{ marginLeft: collapsed ? '5rem' : '16rem' }}
      className="flex flex-col flex-grow transition-all duration-300"
    >
      <main className="flex-grow mt-16 p-6 bg-gray-100">
        {children}
      </main>
      <footer className="bg-white text-center py-4 shadow-md">
        <p className="text-gray-600">
          UNIVERSIDADE SÃO FRANCISCO - 2024
        </p>
      </footer>
    </motion.div>
  );
};

export default SidebarMarginWrapper;
