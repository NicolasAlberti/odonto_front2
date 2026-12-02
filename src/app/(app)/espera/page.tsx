// src/app/espera/page.tsx
"use client";

import { API_BASE_URL } from "@/utils/apiBaseUrl";
import React, { useEffect, useState, Fragment, useCallback } from "react";
import axios, { AxiosInstance } from "axios";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search, Eye, X, Calendar, Briefcase, FileText, List, Mail, Phone, User,
  Smartphone, Home, AlertCircle, Loader, Users, Trash2, Menu
} from "lucide-react";
import debounce from "lodash.debounce";

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
});

// --- Type Definitions ---
interface Address {
  endereco: string;
  numero: string;
  bairro: string;
  complemento?: string;
  cidade: string;
  uf: string;
  cep: string;
}

interface UserData {
  status: string;
  dataCadastro: string;
  observacoes?: string;
  nascimento: string;
  idade: number | null;
  profissao: string;
  estadoCivil: string;
  nome: string;
  cpf: string;
  rg: string;
  nacionalidade: string;
  sexo: string;
  email: string;
  telResidencial: string;
  telComercial?: string;
  celular: string;
  operadora: string;
  observacao: string;
  matricula: string;
  residencial?: Address;
  comercial?: Address;
}

interface WaitingPatient {
  id: string;
  clinic: string;
  dateAdded: string;
  observacoes?: string;
  userData: UserData;
}

interface Clinic {
  clinic: string;
  patientCount: number;
}

// --- Props Interfaces for Components ---
interface DetailItemProps {
    icon: React.ElementType;
    label: string;
    value?: string | number | null;
}

interface ModalBaseProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    maxWidth?: string;
}

interface PatientRowProps {
    patient: WaitingPatient;
    onViewDetails: (patient: WaitingPatient) => void;
    onDelete: (patient: WaitingPatient) => void;
}

interface EmptyStateProps {
    icon: React.ElementType;
    title: string;
    message: string;
}

interface PatientDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    patient: WaitingPatient | null;
}

interface ConfirmDeleteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    patientName?: string;
}


// --- Reusable Components ---
const DetailItem = ({ icon: Icon, label, value }: DetailItemProps) => (
    <div className="flex items-start gap-3">
        <Icon className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
        <div>
            <p className="text-sm text-slate-500">{label}</p>
            <span className="font-semibold text-slate-800">{value || 'Não informado'}</span>
        </div>
    </div>
);

const ModalBase = ({ isOpen, onClose, children, maxWidth = "max-w-4xl" }: ModalBaseProps) => (
    <AnimatePresence>
        {isOpen && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.95, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 20 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className={`relative bg-white rounded-2xl shadow-2xl w-full ${maxWidth}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {children}
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
);

// --- Page Component ---
const EsperaPage = () => {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<string | null>(null);
  const [waitingPatients, setWaitingPatients] = useState<WaitingPatient[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<WaitingPatient | null>(null);
  const [isLoadingClinics, setIsLoadingClinics] = useState(true);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmDeleteModalOpen, setConfirmDeleteModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchClinics = useCallback(async () => {
    setIsLoadingClinics(true);
    setError(null);
    try {
      const response = await api.get<Clinic[]>("/api/clinicas");
      setClinics(response.data);
      if (response.data.length > 0 && !selectedClinic) {
        setSelectedClinic(response.data[0].clinic);
      }
    } catch (err) {
      console.error("Erro ao buscar clínicas:", err);
      setError("Não foi possível carregar as clínicas. Tente novamente mais tarde.");
    } finally {
      setIsLoadingClinics(false);
    }
  }, [selectedClinic]);

  const fetchWaitingPatients = useCallback(
    debounce(async (clinic: string, query: string) => {
      if (!clinic) return;
      setIsLoadingPatients(true);
      setError(null);
      try {
        const params = { clinic, nome: query || undefined };
        const response = await api.get<WaitingPatient[]>("/api/espera", { params });
        setWaitingPatients(response.data);
      } catch (err) {
        console.error("Erro ao buscar pacientes:", err);
        setError("Não foi possível carregar os pacientes da clínica selecionada.");
      } finally {
        setIsLoadingPatients(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    fetchClinics();
  }, [fetchClinics]);

  useEffect(() => {
    if (selectedClinic) {
      fetchWaitingPatients(selectedClinic, searchQuery);
    } else {
      setWaitingPatients([]);
    }
    return () => fetchWaitingPatients.cancel();
  }, [selectedClinic, searchQuery, fetchWaitingPatients]);

  const handleViewDetails = (patient: WaitingPatient) => {
    setSelectedPatient(patient);
    setIsModalOpen(true);
  };

  const handleDeleteRequest = (patient: WaitingPatient) => {
    setSelectedPatient(patient);
    setConfirmDeleteModalOpen(true);
  };

  const confirmDeletePatient = async () => {
    if (!selectedPatient) return;
    try {
      await api.delete(`/api/espera/${selectedPatient.id}`);
      setWaitingPatients(prev => prev.filter(p => p.id !== selectedPatient.id));
      setClinics(prev => prev.map(c => c.clinic === selectedPatient.clinic ? {...c, patientCount: Math.max(0, c.patientCount - 1)} : c));
      setConfirmDeleteModalOpen(false);
      setSelectedPatient(null);
    } catch (err) {
      console.error("Erro ao excluir paciente:", err);
      setError("Falha ao excluir paciente.");
    }
  };
  
  const handleSelectClinic = (clinic: string) => {
    setSelectedClinic(clinic);
    if (isSidebarOpen) {
        setIsSidebarOpen(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <div className="flex flex-col lg:flex-row">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 bg-white/80 backdrop-blur-sm border-b border-slate-200 p-4 flex items-center justify-between z-30">
          <h1 className="text-lg font-bold text-slate-800">{selectedClinic || "Clínicas"}</h1>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 rounded-lg">
              <Menu size={22} />
          </button>
        </header>

        {/* Sidebar */}
        <AnimatePresence>
            {isSidebarOpen && (
                 <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsSidebarOpen(false)} 
                    className="fixed inset-0 bg-black/30 z-40 lg:hidden"
                 />
            )}
        </AnimatePresence>
        <aside className={`fixed top-0 left-0 w-72 lg:w-80 bg-white h-full z-50 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200 p-6 flex-col transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex`}>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-blue-100 rounded-lg">
                <List className="h-6 w-6 text-blue-600" />
            </div>
            <h1 className="text-xl font-bold text-slate-800">Clínicas</h1>
          </div>
          <div className="flex-grow overflow-y-auto -mr-4 pr-4 space-y-2">
            {isLoadingClinics ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-12 bg-slate-200 rounded-lg animate-pulse"></div>
              ))
            ) : (
              clinics.map((clinic) => (
                <button
                  key={clinic.clinic}
                  onClick={() => handleSelectClinic(clinic.clinic)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-left transition-all duration-200 group ${
                    selectedClinic === clinic.clinic
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                      : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <span className="font-semibold">{clinic.clinic}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold transition-colors ${selectedClinic === clinic.clinic ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600 group-hover:bg-blue-200'}`}>
                    {clinic.patientCount}
                  </span>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <header className="mb-8 hidden lg:block">
            {selectedClinic ? (
                <>
                    <h2 className="text-4xl font-bold tracking-tight text-slate-900">{selectedClinic}</h2>
                    <p className="mt-2 text-lg text-slate-600">Pacientes na lista de espera</p>
                </>
            ) : (
                <h2 className="text-4xl font-bold tracking-tight text-slate-900">Lista de Espera</h2>
            )}
          </header>
          
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-r-lg" role="alert">
              <p className="font-bold">Erro</p>
              <p>{error}</p>
            </div>
          )}

          {selectedClinic ? (
            <>
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Pesquisar por nome do paciente..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full max-w-lg pl-12 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left min-w-[640px]">
                    <thead className="bg-slate-100/80">
                      <tr>
                        <th className="p-4 font-semibold text-slate-600">Paciente</th>
                        <th className="p-4 font-semibold text-slate-600 hidden md:table-cell">Matrícula</th>
                        <th className="p-4 font-semibold text-slate-600 hidden lg:table-cell">CPF</th>
                        <th className="p-4 font-semibold text-slate-600">Data de Adição</th>
                        <th className="p-4 font-semibold text-slate-600 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {isLoadingPatients ? (
                        Array.from({ length: 5 }).map((_, i) => <PatientRowSkeleton key={i} />)
                      ) : waitingPatients.length > 0 ? (
                        waitingPatients.map((patient) => (
                           <PatientRow key={patient.id} patient={patient} onViewDetails={handleViewDetails} onDelete={handleDeleteRequest} />
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-16">
                            <EmptyState
                                icon={Users}
                                title="Nenhum paciente encontrado"
                                message={searchQuery ? "Tente ajustar sua busca ou verifique o nome digitado." : "Não há pacientes na lista de espera para esta clínica."}
                            />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : !isLoadingClinics && (
            <div className="flex items-center justify-center h-full">
                <EmptyState
                    icon={List}
                    title="Selecione uma clínica"
                    message="Escolha uma clínica na barra lateral para visualizar os pacientes na lista de espera."
                />
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <PatientDetailModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} patient={selectedPatient} />
      <ConfirmDeleteModal isOpen={isConfirmDeleteModalOpen} onClose={() => setConfirmDeleteModalOpen(false)} onConfirm={confirmDeletePatient} patientName={selectedPatient?.userData.nome} />
    </div>
  );
};

// --- Sub-components ---

const PatientRow = ({ patient, onViewDetails, onDelete }: PatientRowProps) => (
    <tr className="hover:bg-slate-50 transition-colors duration-150">
        <td className="p-4">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-100 rounded-full flex-shrink-0 flex items-center justify-center border-2 border-white shadow-inner">
                    <span className="text-base font-bold text-blue-600">{patient.userData.nome.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                    <p className="font-bold text-slate-900">{patient.userData.nome}</p>
                    <p className="text-xs text-slate-500">{patient.userData.email}</p>
                </div>
            </div>
        </td>
        <td className="p-4 text-slate-600 hidden md:table-cell">{patient.userData.matricula}</td>
        <td className="p-4 text-slate-600 hidden lg:table-cell">{patient.userData.cpf}</td>
        <td className="p-4 text-slate-600">{new Date(patient.dateAdded).toLocaleDateString()}</td>
        <td className="p-4 text-right">
            <div className="flex items-center justify-end gap-2">
                <button onClick={() => onViewDetails(patient)} className="p-2 rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"><Eye size={18}/></button>
                <button onClick={() => onDelete(patient)} className="p-2 rounded-md text-red-500 hover:bg-red-100 transition-colors"><Trash2 size={18}/></button>
            </div>
        </td>
    </tr>
);

const PatientRowSkeleton = () => (
    <tr className="animate-pulse">
        <td className="p-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-slate-200 rounded-full"></div><div><div className="h-4 w-28 bg-slate-200 rounded"></div><div className="h-3 w-36 bg-slate-200 rounded mt-1.5"></div></div></div></td>
        <td className="p-4 hidden md:table-cell"><div className="h-4 w-20 bg-slate-200 rounded"></div></td>
        <td className="p-4 hidden lg:table-cell"><div className="h-4 w-24 bg-slate-200 rounded"></div></td>
        <td className="p-4"><div className="h-4 w-24 bg-slate-200 rounded"></div></td>
        <td className="p-4 text-right"><div className="flex justify-end gap-2"><div className="h-8 w-8 bg-slate-200 rounded-md"></div><div className="h-8 w-8 bg-slate-200 rounded-md"></div></div></td>
    </tr>
);

const EmptyState = ({ icon: Icon, title, message }: EmptyStateProps) => (
    <div className="w-full col-span-full flex flex-col items-center justify-center text-center py-10 px-6">
        <div className="p-4 bg-slate-200/80 rounded-full mb-5">
            <Icon className="h-12 w-12 text-slate-500" />
        </div>
        <h3 className="text-xl font-semibold text-slate-800">{title}</h3>
        <p className="text-slate-500 mt-2 max-w-sm">{message}</p>
    </div>
);

const PatientDetailModal = ({ isOpen, onClose, patient }: PatientDetailModalProps) => {
    if (!patient) return null;
    return (
        <ModalBase isOpen={isOpen} onClose={onClose} maxWidth="max-w-4xl">
            <div className="p-8">
                <div className="flex flex-col sm:flex-row items-start justify-between pb-5 border-b border-slate-200 mb-6 gap-4">
                    <div className="flex items-center gap-5">
                        <div className="w-20 h-20 bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center">
                            <span className="text-4xl text-blue-600 font-bold">{patient.userData.nome.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900">{patient.userData.nome}</h2>
                            <p className="text-slate-500 text-lg">Clínica: <span className="font-medium text-slate-700">{patient.clinic}</span></p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full text-slate-400 hover:bg-slate-100 absolute top-4 right-4 sm:relative sm:top-0 sm:right-0"><X /></button>
                </div>
                <div className="space-y-8 max-h-[65vh] overflow-y-auto pr-4 -mr-4">
                    <section>
                        <h3 className="font-semibold text-xl text-slate-800 mb-4">Informações Pessoais</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                            <DetailItem icon={User} label="Matrícula" value={patient.userData.matricula} />
                            <DetailItem icon={FileText} label="CPF" value={patient.userData.cpf} />
                            <DetailItem icon={FileText} label="RG" value={patient.userData.rg} />
                            <DetailItem icon={Calendar} label="Nascimento" value={new Date(patient.userData.nascimento).toLocaleDateString()} />
                            <DetailItem icon={User} label="Sexo" value={patient.userData.sexo} />
                            <DetailItem icon={Briefcase} label="Profissão" value={patient.userData.profissao} />
                        </div>
                    </section>
                    <section>
                        <h3 className="font-semibold text-xl text-slate-800 mb-4 pt-6 border-t border-slate-200/80">Contato</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                            <DetailItem icon={Smartphone} label="Celular" value={patient.userData.celular} />
                            <DetailItem icon={Phone} label="Telefone Residencial" value={patient.userData.telResidencial} />
                            <DetailItem icon={Mail} label="Email" value={patient.userData.email} />
                        </div>
                    </section>
                    {patient.userData.residencial && (
                        <section>
                            <h3 className="font-semibold text-xl text-slate-800 mb-4 pt-6 border-t border-slate-200/80">Endereço</h3>
                            <p className="text-slate-700 flex items-start gap-3 text-base">
                                <Home className="h-5 w-5 text-slate-400 shrink-0 mt-1"/>
                                {`${patient.userData.residencial.endereco}, ${patient.userData.residencial.numero} - ${patient.userData.residencial.bairro}, ${patient.userData.residencial.cidade} - ${patient.userData.residencial.uf}`}
                            </p>
                        </section>
                    )}
                </div>
            </div>
        </ModalBase>
    );
};

const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm, patientName }: ConfirmDeleteModalProps) => (
    <ModalBase isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
        <div className="p-6 text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100">
                <Trash2 className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-xl leading-6 font-bold text-slate-900 mt-5">Excluir Paciente</h3>
            <div className="mt-2 px-4 py-3">
                <p className="text-base text-slate-500">
                    Tem certeza que deseja remover <br/><strong>{patientName}</strong><br/> da lista de espera?
                </p>
            </div>
            <div className="flex justify-center gap-4 mt-5">
                <button onClick={onClose} className="px-8 py-2.5 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 font-semibold transition-colors">Cancelar</button>
                <button onClick={onConfirm} className="px-8 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold transition-colors">Excluir</button>
            </div>
        </div>
    </ModalBase>
);

export default EsperaPage;
