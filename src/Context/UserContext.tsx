"use client";

import React, { createContext, useState, useEffect, ReactNode } from "react";

interface User {
  username: string;
  role: string;
}

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  isError: boolean;
}

export const UserContext = createContext<UserContextType>({
  user: null,
  isLoading: true,
  isError: false,
});

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Ajuste a URL para seu backend:
        // Ex: "http://10.95.40.22:8000/usuarios/me"
        const response = await fetch("http://10.95.40.75:8000/usuarios/me", {
          method: "GET",
          credentials: "include",
        });

        if (response.ok) {
          const data: User = await response.json();
          setUser(data);
          setIsError(false);
        } else {
          setUser(null);
          setIsError(true);
        }
      } catch (error) {
        console.error("Erro ao buscar informações do usuário:", error);
        setUser(null);
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, isLoading, isError }}>
      {children}
    </UserContext.Provider>
  );
};
