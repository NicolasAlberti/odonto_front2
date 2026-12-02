// src/app/login/page.tsx
"use client";

import { API_BASE_URL } from "@/utils/apiBaseUrl";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Lock, LogIn, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import usfImage from "./usf.png"; // Make sure this path is correct

// --- Type Definitions ---
type InputFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon: React.ElementType;
};

type AnimatedButtonProps = {
  isSubmitting: boolean;
  children: React.ReactNode;
};

type ErrorMessageProps = {
  message: string;
};

// --- Reusable Components ---
const InputField = ({ icon: Icon, ...props }: InputFieldProps) => (
    <div className="relative flex items-center">
        <Icon className="absolute left-4 h-5 w-5 text-slate-400" />
        <input
            className="w-full rounded-lg border border-slate-300 bg-slate-100/80 py-3 pl-12 pr-4 text-slate-800 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
            {...props}
        />
    </div>
);

const AnimatedButton = ({ isSubmitting, children }: AnimatedButtonProps) => (
    <motion.button
        type="submit"
        className="w-full py-3.5 text-lg font-semibold text-white bg-blue-600 rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-300 disabled:bg-blue-400"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        disabled={isSubmitting}
    >
        <AnimatePresence mode="wait">
            {isSubmitting ? (
                <motion.div key="loader" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
                    <Loader2 className="animate-spin mx-auto w-6 h-6" />
                </motion.div>
            ) : (
                <motion.span key="text" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                    {children}
                </motion.span>
            )}
        </AnimatePresence>
    </motion.button>
);

const ErrorMessage = ({ message }: ErrorMessageProps) => (
    <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 rounded-lg bg-red-100 p-3 text-sm font-medium text-red-700"
    >
        <AlertTriangle className="h-5 w-5" />
        {message}
    </motion.div>
);

const SuccessOverlay = () => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm"
    >
        <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
        >
            <CheckCircle className="h-20 w-20 text-emerald-500" />
        </motion.div>
        <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-4 text-2xl font-bold text-slate-800"
        >
            Login bem-sucedido!
        </motion.h2>
        <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-1 text-slate-500"
        >
            Redirecionando para o sistema...
        </motion.p>
    </motion.div>
);

// --- Main Login Page Component ---
export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loginSuccess, setLoginSuccess] = useState(false);
    const [loginError, setLoginError] = useState<string | null>(null);
    const router = useRouter();

    const [hasMounted, setHasMounted] = useState(false);
    useEffect(() => {
        setHasMounted(true);
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setLoginError(null);

        const formData = new URLSearchParams();
        formData.append("username", username);
        formData.append("password", password);

        try {
            const res = await fetch(`${API_BASE_URL}/login`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: formData,
            });

            if (res.ok) {
                setLoginSuccess(true);
                setTimeout(() => {
                    router.push("/");
                }, 2000);
            } else {
                const errorData = await res.json().catch(() => null);
                setLoginError(errorData?.detail || "Usuário ou senha inválidos.");
            }
        } catch (error) {
            setLoginError("Erro de conexão. Tente novamente.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!hasMounted) {
        return null; 
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
            <motion.div 
                className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 shadow-2xl rounded-2xl overflow-hidden"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                {/* Left Side - Branding */}
                <div className="hidden md:flex flex-col items-center justify-center p-12 bg-blue-600 text-white text-center">
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 150, damping: 20, delay: 0.2 }}
                    >
                        <Image src={usfImage} alt="Logo USF" width={120} height={120} unoptimized />
                    </motion.div>
                    <motion.h1
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="mt-6 text-3xl font-bold"
                    >
                        Sistema de Odontologia
                    </motion.h1>
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="mt-2 text-blue-200"
                    >
                        Universidade São Francisco
                    </motion.p>
                </div>

                {/* Right Side - Form */}
                <div className="relative bg-white p-8 sm:p-12">
                    <AnimatePresence>
                        {loginSuccess && <SuccessOverlay />}
                    </AnimatePresence>

                    <div className="space-y-4 mb-8">
                        <h2 className="text-3xl font-bold text-slate-800">Acessar o Sistema</h2>
                        <p className="text-slate-500">Bem-vindo! Por favor, insira suas credenciais.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <InputField
                            icon={User}
                            type="text"
                            placeholder="Usuário"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                        <InputField
                            icon={Lock}
                            type="password"
                            placeholder="Senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        
                        <AnimatePresence>
                            {loginError && <ErrorMessage message={loginError} />}
                        </AnimatePresence>

                        <AnimatedButton isSubmitting={isSubmitting}>
                            Entrar
                        </AnimatedButton>
                    </form>

                    <div className="mt-6 text-center">
                        <button className="text-sm text-blue-600 hover:underline focus:outline-none">
                            Esqueceu sua senha?
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
