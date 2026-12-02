"use client";

import { API_BASE_URL } from "@/utils/apiBaseUrl";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { 
  UserPlus, 
  ClipboardList, 
  Calendar, 
  FileText, 
  Clock, 
  Users,
  CalendarCheck,
  Percent,
  ChevronRight
} from 'lucide-react';

// --- Tipos para os Dados (Boas Práticas) ---
type QuickAction = {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
  color: string;
};

// ✅ TIPO ADICIONADO: Define a estrutura do evento vindo da API
type ApiEventItem = {
  id: string;
  start: string; // Vem como string ISO da API
  pacienteNome: string;
  title: string;
  category: string;
};

type AgendaItem = {
  id:string;
  time: string;
  patientName: string;
  procedure: string;
  clinic: string;
};

type GlobalKPIs = {
  pacientesCadastrados: number;
  atendimentosHoje: number;
  presentPercent: number;
  absentPercent: number;
};

// ✅ TIPO ADICIONADO: Define as props do KPICard
type KPICardProps = {
  icon: React.ElementType;
  title: string;
  value: string | number;
  color: string;
};


// --- Dados Estáticos (Ações Rápidas) ---
const quickActions: QuickAction[] = [
  {
    title: 'Novo Cadastro',
    description: 'Adicione um novo paciente ao sistema.',
    href: '/cadastro',
    icon: UserPlus,
    color: 'text-blue-500',
  },
  {
    title: 'Listagem de Pacientes',
    description: 'Consulte e gerencie os pacientes existentes.',
    href: '/listagem',
    icon: ClipboardList,
    color: 'text-indigo-500',
  },
  {
    title: 'Ver Calendário',
    description: 'Acesse a agenda de atendimentos.',
    href: '/calendar',
    icon: Calendar,
    color: 'text-teal-500',
  },
  {
    title: 'Gerar Relatórios',
    description: 'Crie relatórios e analise dados da clínica.',
    href: '/relatorio',
    icon: FileText,
    color: 'text-rose-500',
  },
];

// --- Componente Principal da Página ---
export default function HomePage() {
  const [username, setUsername] = useState("Usuário");
  const [kpis, setKpis] = useState<GlobalKPIs | null>(null);
  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Efeito para buscar todos os dados do dashboard
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
        const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();

        const [userRes, kpisRes, agendaRes] = await Promise.all([
          fetch(`${API_BASE_URL}/usuarios/me`, { credentials: "include" }),
          fetch(`${API_BASE_URL}/api/reports/global`, { credentials: "include" }),
          fetch(`${API_BASE_URL}/api/events?start=${startOfDay}&end=${endOfDay}`, { credentials: "include" })
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          setUsername(userData.username || "Usuário");
        }

        if (kpisRes.ok) {
          const kpisData = await kpisRes.json();
          setKpis(kpisData);
        }

        if (agendaRes.ok) {
          // ✅ CORREÇÃO AQUI: Aplicamos o tipo `ApiEventItem[]` aos dados da API
          const agendaData = await agendaRes.json() as ApiEventItem[];
          
          // Agora o TypeScript sabe que `item` é do tipo `ApiEventItem`
          const formattedAgenda = agendaData
            .map((item) => ({ // O erro não acontece mais aqui
              id: item.id,
              time: new Date(item.start).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
              patientName: item.pacienteNome || 'Paciente não especificado',
              procedure: item.title,
              clinic: item.category || 'Clínica não especificada'
            }))
            .sort((a, b) => a.time.localeCompare(b.time)); 
          setAgenda(formattedAgenda);
        }

      } catch (error) {
        console.error("Erro ao buscar dados para o dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
  };

  const SkeletonCard = () => (
    <div className="h-28 w-full animate-pulse rounded-xl bg-slate-200 p-5"></div>
  );
  
  const SkeletonList = () => (
    <div className="space-y-2 p-4">
      <div className="h-12 w-full animate-pulse rounded-lg bg-slate-200"></div>
      <div className="h-12 w-full animate-pulse rounded-lg bg-slate-200"></div>
      <div className="h-12 w-full animate-pulse rounded-lg bg-slate-200"></div>
    </div>
  );

  return (
    <motion.div 
      className="space-y-8"
      initial="hidden"
      animate="show"
      variants={containerVariants}
    >
      {/* --- Cabeçalho de Boas-Vindas --- */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
          {getGreeting()}, {username}!
        </h1>
        <p className="mt-1 text-slate-500">
          Aqui está um resumo da sua clínica para hoje.
        </p>
      </motion.div>

      {/* --- Grade de KPIs --- */}
      <motion.div 
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
        variants={containerVariants}
      >
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : kpis ? (
          <>
            <KPICard icon={Users} title="Pacientes Cadastrados" value={kpis.pacientesCadastrados} color="text-blue-500" />
            <KPICard icon={CalendarCheck} title="Atendimentos Hoje" value={kpis.atendimentosHoje} color="text-teal-500" />
            <KPICard icon={Percent} title="Taxa de Presença" value={`${kpis.presentPercent}%`} color="text-green-500" />
            <KPICard icon={Percent} title="Taxa de Ausência" value={`${kpis.absentPercent}%`} color="text-red-500" />
          </>
        ) : (
          <p className="col-span-full text-slate-500">Não foi possível carregar os indicadores.</p>
        )}
      </motion.div>

      {/* --- Seção de Ações Rápidas e Agenda do Dia --- */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Coluna da Agenda */}
        <motion.div className="lg:col-span-2" variants={itemVariants}>
          <h2 className="text-xl font-semibold text-slate-700">Agenda do Dia</h2>
          <div className="mt-4 flow-root">
            <div className="inline-block min-w-full py-2 align-middle">
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                {loading ? <SkeletonList /> : (
                  <ul role="list" className="divide-y divide-slate-200">
                    {agenda.length > 0 ? (
                      agenda.map((item) => (
                        <li key={item.id} className="flex items-center gap-4 px-4 py-3 sm:px-6">
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <Clock className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="truncate font-medium text-slate-800">{item.patientName}</p>
                            <p className="truncate text-sm text-slate-500">{item.procedure}</p>
                          </div>
                          <div className="hidden sm:block">
                            <p className="text-sm font-medium text-slate-600">{item.time}</p>
                          </div>
                        </li>
                      ))
                    ) : (
                      <li className="px-4 py-10 text-center text-sm text-slate-500 sm:px-6">
                        Nenhum agendamento para hoje.
                      </li>
                    )}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </motion.div>
        
        {/* Coluna de Ações Rápidas */}
        <motion.div className="lg:col-span-1" variants={itemVariants}>
          <h2 className="text-xl font-semibold text-slate-700">Ações Rápidas</h2>
          <div className="mt-4 space-y-4">
            {quickActions.map((action) => (
              <Link href={action.href} key={action.title}>
                <div className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-500 hover:shadow-md">
                  <div className="flex items-center gap-4">
                    <action.icon className={`h-6 w-6 flex-shrink-0 ${action.color}`} strokeWidth={1.5} />
                    <span className="font-semibold text-slate-700">{action.title}</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

// --- Componente Auxiliar para Card de KPI ---
// ✅ CORREÇÃO AQUI: Adicionamos o tipo `KPICardProps` para tipar as propriedades
const KPICard = ({ icon: Icon, title, value, color }: KPICardProps) => (
  <motion.div 
    className="rounded-xl border border-slate-200 bg-white p-5"
    variants={{
      hidden: { y: 20, opacity: 0 },
      show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
    }}
  >
    <div className="flex items-center gap-4">
      <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  </motion.div>
);