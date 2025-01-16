"use client";

import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { FaArrowDown } from 'react-icons/fa';
import { SidebarContext } from '../../components/SidebarContext';

export default function HomePage() {
  const { collapsed } = useContext(SidebarContext);

  return (
    <motion.main
      className="relative min-h-screen overflow-hidden text-gray-800 transition-all duration-300 z-0"
      animate={{ marginLeft: collapsed ? '1rem' : '16rem' }}
    >
      {/* Fundo dinâmico com gradiente animado */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
        style={{
          background: 'linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%)',
        }}
      ></motion.div>

      {/* Camada de conteúdo principal */}
      <div className="relative flex flex-col items-center justify-center min-h-screen px-4 text-center z-0">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="max-w-20xl"
        >
          <h1 className="text-5xl md:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-teal-500 mb-6">
            Bem-vindo ao Sistema de Clínica Odontológica da Universidade São Francisco
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-8">
            Uma plataforma de administração de controle e agendamento de pacientes
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-full shadow-lg hover:bg-blue-700 transition"
            onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
          >
            Descubra Mais
          </motion.button>
        </motion.div>
      </div>

      {/* Indicador de rolagem */}
      <motion.div
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-blue-600 cursor-pointer z-0"
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
      >
        <FaArrowDown size={30} />
      </motion.div>

      {/* Seção de funcionalidades */}
      <section className="relative py-20 bg-white z-0">
        <div className="max-w-6xl mx-auto px-4">
          <motion.h2
            className="text-4xl font-bold text-center mb-12 text-gray-800"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            Funcionalidades
          </motion.h2>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
          >
            {[
              { src: '/cadastrohome.png', alt: 'Cadastro', title: 'Cadastro', desc: 'Cadastro de pacientes para os atendimentos.' },
              { src: '/listagemhome.png', alt: 'Listagem', title: 'Listagem', desc: 'Listagem detalhada dos pacientes cadastrados.' },
              { src: '/relatoriohome.png', alt: 'Relatórios', title: 'Relatórios', desc: 'Geração de relatórios personalizados.' },
              { src: '/suportehome.png', alt: 'Suporte', title: 'Suporte', desc: 'Suporte técnico para problemas no sistema.' },
            ].map((card, i) => (
              <motion.div
                key={i}
                className="flex flex-col items-center text-center p-6 bg-gray-50 rounded-xl shadow-lg cursor-pointer"
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <Image src={card.src} alt={card.alt} width={80} height={80} />
                <h3 className="text-2xl font-semibold mt-4 mb-2 text-gray-800">{card.title}</h3>
                <p className="text-gray-600">{card.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
