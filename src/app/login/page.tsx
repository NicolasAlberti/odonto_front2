"use client";

import React, { useState, useEffect, memo } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { FaUser, FaLock } from "react-icons/fa";
import { ImSpinner2 } from "react-icons/im";
import { useRouter } from "next/navigation";
import Image from "next/image";
import usfImage from "./usf.png";
import backgroundImage from "./background.jpg";

// Componente Background isolado com React.memo
const Background = memo(({ mouseX, mouseY }: { mouseX: any; mouseY: any }) => {
  const rotateX = useTransform(mouseY, [0, window.innerHeight], [10, -10]);
  const rotateY = useTransform(mouseX, [0, window.innerWidth], [-10, 10]);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 bottom-0 -z-10 bg-fixed bg-center"
      style={{
        backgroundImage: `url(${backgroundImage.src})`,
        backgroundSize: "cover",
        rotateX,
        rotateY,
      }}
      initial={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={{
        opacity: { duration: 1, ease: "easeOut" },
        scale: { type: "spring", stiffness: 50, damping: 20 },
        filter: { duration: 1, ease: "easeOut" },
      }}
      onMouseMove={(e) => {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      }}
    />
  );
});

// Componente Modal estilizado com Tailwind CSS e Framer Motion
const Modal = ({ onClose }: { onClose: () => void }) => (
  <motion.div
    className="fixed inset-0 flex items-center justify-center z-50"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  >
    {/* Overlay */}
    <div
      className="absolute inset-0 bg-black bg-opacity-50"
      onClick={onClose}
    />

    {/* Conteúdo do Modal */}
    <motion.div
      className="relative bg-white rounded-lg shadow-lg max-w-md mx-auto p-6 z-10"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      <h3 className="text-2xl font-bold mb-4">Recuperação de Senha</h3>
      <p className="text-gray-700 mb-6">
        Esqueceu a sua senha? Entre em contato através do email:{" "}
        <a
          href="mailto:nicoals.alberti@usf.edu.br"
          className="text-blue-600 underline"
        >
          nicoals.alberti@usf.edu.br
        </a>{" "}
        para auxílio técnico na recuperação da senha.
      </p>
      <button
        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none"
        onClick={onClose}
      >
        Fechar
      </button>
    </motion.div>
  </motion.div>
);

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [senha, setSenha] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const router = useRouter();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setLoginError(null);

    const formData = new URLSearchParams();
    formData.append("username", username);
    formData.append("password", senha);

    const res = await fetch("http://10.95.40.75:8000/login", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData,
    });

    setIsSubmitting(false);

    if (res.ok) {
      setLoginSuccess(true);
      // Após um curto intervalo, redirecione para o sistema
      setTimeout(() => {
        router.push("/");
      }, 3000);
    } else {
      setLoginError("Usuário ou Senha Incorreta");
    }
  };

  if (isLoading) {
    return (
      <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
        {/* Pré-exibição sem background */}
        <motion.div
          className="relative text-center text-white z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mx-auto mb-4 w-24 h-24"
          >
            <Image src={usfImage} alt="Logo" width={96} height={96} unoptimized />
          </motion.div>
          <motion.h1
            className="mb-2 text-4xl font-bold"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            Sistema Odontologia
          </motion.h1>
          <motion.h2
            className="mb-6 text-2xl"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.9 }}
          >
            Universidade São Francisco
          </motion.h2>
          <motion.div
            className="flex items-center justify-center"
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, ease: "linear", repeat: Infinity }}
          >
            <ImSpinner2 className="w-8 h-8" />
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // Pós-login: Sucesso no login
  if (loginSuccess) {
    return (
      <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
        {/* Background interativo */}
        <Background mouseX={mouseX} mouseY={mouseY} />
        
        {/* Overlay semitransparente cobrindo toda a tela */}
        <div className="fixed inset-0 bg-black opacity-40 z-0" />
        
        <motion.div
          className="relative text-center text-white z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <motion.h1
            className="mb-4 text-5xl font-bold"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Login Realizado com Sucesso!
          </motion.h1>
          <motion.h2
            className="mb-6 text-2xl"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            Você será redirecionado...
          </motion.h2>
          <motion.div
            className="flex items-center justify-center"
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, ease: "linear", repeat: Infinity }}
          >
            <ImSpinner2 className="w-10 h-10 text-white" />
          </motion.div>
        </motion.div>
      </div>
    );
  }
  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
      <Background mouseX={mouseX} mouseY={mouseY} />
      <motion.div
        className="relative z-10 w-full max-w-2xl p-10 bg-white shadow-2xl rounded-3xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.h2
          className="mb-8 text-4xl font-extrabold text-center text-gray-800"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          Sistema de Agendamentos Clínicos - Odontologia
        </motion.h2>
        <form onSubmit={handleLogin} className="space-y-6">
          <motion.div
            className="flex items-center p-4 bg-gray-100 rounded-md"
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <FaUser className="text-gray-400" />
            <input
              type="text"
              placeholder="Usuário"
              className="w-full pl-4 bg-transparent focus:outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </motion.div>
          <motion.div
            className="flex items-center p-4 bg-gray-100 rounded-md"
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.9 }}
          >
            <FaLock className="text-gray-400" />
            <input
              type="password"
              placeholder="Senha"
              className="w-full pl-4 bg-transparent focus:outline-none"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </motion.div>
          {loginError && (
            <div className="text-red-600 text-center">{loginError}</div>
          )}
          <motion.button
            type="submit"
            className="w-full py-4 text-xl font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:bg-blue-700"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ImSpinner2 className="animate-spin mx-auto w-6 h-6" />
            ) : (
              "Entrar"
            )}
          </motion.button>
        </form>
        <motion.div
          className="mt-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.2 }}
        >
          <button
            onClick={() => setShowModal(true)}
            className="text-sm text-blue-600 hover:underline focus:outline-none"
          >
            Esqueceu sua senha?
          </button>
        </motion.div>
      </motion.div>
      {/* Renderização condicional do Modal */}
      {showModal && <Modal onClose={() => setShowModal(false)} />}
    </div>
  );
}
