"use client";
import React, { createContext, useState, ReactNode } from 'react';

interface SidebarContextProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}

export const SidebarContext = createContext<SidebarContextProps>({
  collapsed: false,
  setCollapsed: () => {},
});

export const SidebarProvider = ({ children }: { children: ReactNode }) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      {children}
    </SidebarContext.Provider>
  );
};
