"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BellIcon, ArrowRightOnRectangleIcon } from "@heroicons/react/24/outline";
import { motion } from "framer-motion";

const Header = () => {
  const router = useRouter();
  const [username, setUsername] = useState("Usuário");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("http://10.95.40.75:8000/usuarios/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setUsername(data.username || "Usuário");
        }
      } catch (error) {
        console.error("Erro ao obter usuário:", error);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch("http://10.95.40.75:8000/logout", {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        router.push("/login");
      } else {
        const data = await response.json().catch(() => null);
        const msg = data?.detail || "Falha ao deslogar";
        alert(msg);
      }
    } catch (error) {
      console.error("Erro ao deslogar:", error);
      alert("Erro ao deslogar");
    }
  };

  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 w-full h-16 bg-gradient-to-r from-blue-800 to-blue-600 backdrop-blur-md shadow-lg flex items-center justify-between px-8 z-50"
    >
      <motion.div
        className="text-2xl font-extrabold text-white bg-clip-text bg-gradient-to-r from-teal-300 to-blue-300"
        whileHover={{ scale: 1.05 }}
      >
        Universidade São Francisco
      </motion.div>

      <div className="flex items-center space-x-6">
        <motion.span
          className="text-white font-medium"
          whileHover={{ scale: 1.05 }}
        >
          {username}
        </motion.span>
        <motion.img
          src="/icon.png"
          alt="Profile"
          className="h-10 w-10 rounded-full border-2 border-white shadow-md"
          whileHover={{ scale: 1.1 }}
        />
        <motion.div whileHover={{ scale: 1.1 }}>
          <BellIcon className="h-6 w-6 text-white hover:text-gray-300 cursor-pointer transition-colors duration-200" />
        </motion.div>
        <motion.div whileHover={{ scale: 1.1 }}>
          <ArrowRightOnRectangleIcon
            onClick={handleLogout}
            className="h-6 w-6 text-white hover:text-gray-300 cursor-pointer transition-colors duration-200"
          />
        </motion.div>
      </div>
    </motion.header>
  );
};

export default Header;
