/*
 * =================================================================
 * src/app/(app)/check/page.tsx (Versão Corrigida e Atualizada)
 * =================================================================
 * Código ajustado para corrigir o problema de perda de foco no
 * campo de pesquisa, movendo o componente FilterPanel para fora
 * do componente principal.
 *
 * Novas funcionalidades:
 * - Adicionados campos de edição: Prontuário/Matrícula, Telefone Residencial e Observação.
 * - Exibição da observação nos cards de paciente.
 */
"use client";

import { API_BASE_URL } from "@/utils/apiBaseUrl";
import React, { useState, useEffect, useMemo, useCallback, ChangeEvent, Fragment, useRef } from 'react';
import axios, { AxiosInstance } from 'axios';
import ConsentModal from "@/components/Modal";
import { downloadConsentTerm } from "@/utils/downloadConsentTerm";
import { Menu, Transition } from "@headlessui/react";
import { AnimatePresence, motion } from "framer-motion";
import { FiSearch, FiEye, FiMoreVertical, FiPlus, FiFileText, FiAlertCircle, FiUser, FiLoader, FiEdit, FiSave, FiX, FiTrash2 } from 'react-icons/fi';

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

interface Patient {
    id: string;
    isTitular: boolean;
    arcada: string;
    clinicas?: string[];
    status: 'ATIVO' | 'INATIVO' | 'FALECIDO' | 'Na Lista de Espera';
    consultaBloqueada: boolean;
    dataCadastro: string;
    dataRetorno?: string;
    observacoes?: string;
    nascimento: string;
    idade?: number;
    profissao: string;
    cpf: string;
    telResidencial: string;
    telComercial: string;
    celular: string;
    nome: string;
    nomeSocial?: string | null;
    avatar?: string;
    residencial: Address;
    comercial?: Address;
    matricula: string;
    ultimaMatricula: string;
    estadoCivil: string;
    rg: string;
    nacionalidade: string;
    sexo: string;
    email: string;
    operadora: string;
    observacao: string;
    clinica?: string;
    hasCompanion: boolean;
    companionIsLegalRepresentative?: boolean | null;
    companionName?: string;
    companionSocialName?: string | null;
    companionBirthDate?: string | null;
    companionCPF?: string;
    companionRG?: string;
}

// --- Props Interfaces for Components ---
interface PatientCardProps {
    patient: Patient;
    cardRef?: React.Ref<HTMLElement>;
    onViewDetails: (patient: Patient) => void;
    onAddToWaitlist: (patient: Patient) => void;
    onGenerateTerms: (patientId: string) => void;
}

interface PatientActionsMenuProps {
    patient: Patient;
    onViewDetails: (patient: Patient) => void;
    onAddToWaitlist: (patient: Patient) => void;
    onGenerateTerms: (patientId: string) => void;
}

interface PatientDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    patient: Patient;
    isEditing: boolean;
    editedPatient: Patient | null;
    onEditToggle: () => void;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    onSaveChanges: () => void;
    onDelete: () => void;
}

interface ViewPatientDetailsProps {
    patient: Patient;
}

interface EditPatientFormProps {
    patient: Patient | null;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

interface DetailSectionProps {
    title: string;
    children: React.ReactNode;
}

interface DetailItemProps {
    label: string;
    value?: string | number | null;
}

interface FormInputProps {
    label: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    type?: string;
    className?: string;
    rows?: number;
    children?: React.ReactNode;
}

interface WaitingListModalProps {
    isOpen: boolean;
    onClose: () => void;
    patientName: string;
    clinicOptions: string[];
    selectedClinic: string;
    onClinicChange: (value: string) => void;
    onConfirm: () => void;
}

const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});

// --- Main Component ---
const ListagemPage = () => {
    // --- State Management ---
    const [patients, setPatients] = useState<Patient[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isMoreLoading, setIsMoreLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<Patient['status'] | "Todos">("ATIVO");

    // Modals and selected data
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedPatient, setEditedPatient] = useState<Patient | null>(null);
    const [isWaitingListModalOpen, setIsWaitingListModalOpen] = useState(false);
    const [patientToWait, setPatientToWait] = useState<Patient | null>(null);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const [currentPatientIdForTerms, setCurrentPatientIdForTerms] = useState<string | null>(null);

    // Waiting list specific state
    const [clinicOptions] = useState<string[]>([
        "ALTA TECNOLOGIA", "ALTA COMPLEXIDADE", "BUCOMAXILOFACIAL", "COI 1", "COI 2", "COI 3",
        "CLÍNICA INFANTIL", "DIAGNÓSTICO BUCAL", "DENTÍSTICA", "ESTÉTICA BRANCA E VERMELHA",
        "ESTOMATOLOGIA", "ENDODONTIA", "GERIATRIA", "ODONTOPEDIATRIA", "ODONTO HOSPITALAR",
        "ORTODONTIA", "PACIENTES ESPECIAIS", "PERIODONTIA", "REABILITAÇÃO", "REABILITAÇÃO 9ºS", "RADIOLOGIA", "TRIAGEM",
    ]);
    const [selectedClinic, setSelectedClinic] = useState("");

    // Pagination & Infinite Scroll
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const pageSize = 20;
    const observer = useRef<IntersectionObserver>();
    const lastPatientElementRef = useCallback((node: HTMLElement | null) => {
        if (isLoading) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore && !isMoreLoading) {
                loadMorePatients();
            }
        });
        if (node) observer.current.observe(node);
    }, [isLoading, hasMore, isMoreLoading]);


    // --- Data Fetching ---
    const fetchPatients = useCallback(async (page: number, query: string, status: string) => {
        const loadingSetter = page === 1 ? setIsLoading : setIsMoreLoading;
        loadingSetter(true);
        try {
            const response = await api.get(`/api/pacientes`, {
                params: {
                    nome: query,
                    matricula: query,
                    cpf: query,
                    status: status !== "Todos" ? status : undefined,
                    skip: (page - 1) * pageSize,
                    limit: pageSize,
                },
            });
            setPatients(prev => page === 1 ? response.data : [...prev, ...response.data]);
            setHasMore(response.data.length === pageSize);
            setCurrentPage(page);
        } catch (error) {
            console.error("Erro ao buscar pacientes:", error);
            if (page === 1) setPatients([]);
        } finally {
            loadingSetter(false);
        }
    }, []);

    useEffect(() => {
        const handler = setTimeout(() => {
            fetchPatients(1, searchQuery, statusFilter);
        }, 500); // Debounce
        return () => clearTimeout(handler);
    }, [searchQuery, statusFilter, fetchPatients]);

    const loadMorePatients = () => {
        if (!isMoreLoading && hasMore) {
            fetchPatients(currentPage + 1, searchQuery, statusFilter);
        }
    };

    // --- Event Handlers ---
    const openPatientDetails = useCallback(async (patient: Patient) => {
        try {
            const { data } = await api.get<Patient>(`${API_BASE_URL}/api/pacientes/id/${patient.id}`);
            setSelectedPatient(data);
            setEditedPatient({
                ...data,
                companionIsLegalRepresentative: data.companionIsLegalRepresentative ?? !!data.hasCompanion,
            });
            setIsDetailModalOpen(true);
            setIsEditing(false);
        } catch (error) {
            console.error("Erro ao buscar detalhes do paciente:", error);
        }
    }, []);

    const openWaitingListModal = useCallback((patient: Patient) => {
        setPatientToWait(patient);
        setIsWaitingListModalOpen(true);
    }, []);

    const openTermsModal = useCallback((patientId: string) => {
        setCurrentPatientIdForTerms(patientId);
        setIsTermsModalOpen(true);
    }, []);

    const handleUpdatePatient = useCallback(async () => {
        if (!editedPatient) return;
        try {
            const response = await api.put(
                `${API_BASE_URL}/api/pacientes/${editedPatient.id}`,
                editedPatient
            );
            const updatedPatient = response.data;
            setSelectedPatient(updatedPatient);
            setIsEditing(false);
            setPatients(prev => prev.map(p => p.id === updatedPatient.id ? updatedPatient : p));
        } catch (error) {
            console.error("Erro ao atualizar paciente:", error);
        }
    }, [editedPatient]);

    const handleDeletePatient = useCallback(async () => {
        if (!selectedPatient) return;
        if (window.confirm("Tem certeza de que deseja excluir este paciente? Esta ação não pode ser desfeita.")) {
            try {
                await api.delete(`${API_BASE_URL}/api/pacientes/${selectedPatient.id}`);
                setPatients(prev => prev.filter(p => p.id !== selectedPatient.id));
                setIsDetailModalOpen(false);
            } catch (error) {
                console.error("Erro ao excluir paciente:", error);
            }
        }
    }, [selectedPatient]);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        if (!editedPatient) return;

        const target = e.target as HTMLInputElement;
        const { name, value, type } = target;
        let inputValue: string | boolean | null = value;
        if (type === 'checkbox') {
            inputValue = target.checked;
        } else if (name === 'companionBirthDate') {
            inputValue = value || null;
        }

        setEditedPatient(prev => {
            if (!prev) return null;

            // Create a deep copy to avoid direct state mutation
            const newPatientState = JSON.parse(JSON.stringify(prev));

            if (name.includes(".")) {
                const [parentKey, childKey] = name.split(".");
                if (!newPatientState[parentKey]) {
                    newPatientState[parentKey] = {};
                }
                newPatientState[parentKey][childKey] = inputValue;
            } else {
                (newPatientState as any)[name] = inputValue;
            }
            return newPatientState;
        });
    }, [editedPatient]);


    const closeDetailModal = useCallback(() => {
        setIsDetailModalOpen(false);
        setSelectedPatient(null);
        setEditedPatient(null);
        setIsEditing(false);
    }, []);

    const closeWaitingListModal = useCallback(() => {
        setIsWaitingListModalOpen(false);
        setSelectedClinic("");
        setPatientToWait(null);
    }, []);

    const confirmAddToWaitingList = useCallback(async () => {
        if (!patientToWait || !selectedClinic) return;
        try {
            await api.post(`${API_BASE_URL}/api/espera`, {
                patientId: patientToWait.id,
                clinic: selectedClinic,
            });
            setPatients(prev => prev.map(p => p.id === patientToWait.id ? { ...p, status: "Na Lista de Espera" } : p));
            closeWaitingListModal();
        } catch (error) {
            console.error("Erro ao adicionar à lista de espera:", error);
        }
    }, [patientToWait, selectedClinic, closeWaitingListModal]);

    const handleGenerateTerm = useCallback(async () => {
        if (!currentPatientIdForTerms) return;
        await downloadConsentTerm(API_BASE_URL, currentPatientIdForTerms);
        setIsTermsModalOpen(false);
    }, [currentPatientIdForTerms]);

    return (
        <div className="space-y-5">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Listagem de Pacientes</h1>
                <p className="mt-1 text-sm text-slate-600">
                    Pesquise, visualize e gerencie os registros de todos os pacientes.
                </p>
            </div>

            {/* Filters and Actions */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 sticky top-0 z-20">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative min-w-0 flex-[1_1_16rem] md:max-w-md">
                        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            aria-label="Pesquisar pacientes"
                            placeholder="Nome, matrícula ou CPF"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 transition-shadow"
                        />
                    </div>
                    <select
                        aria-label="Filtrar por status"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as Patient['status'] | 'Todos')}
                        className="min-w-0 flex-[1_1_10rem] rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:ring-2 focus:ring-blue-500 md:flex-none"
                    >
                        <option value="Todos">Todos os Status</option>
                        <option value="ATIVO">Ativo</option>
                        <option value="INATIVO">Inativo</option>
                        <option value="FALECIDO">Falecido</option>
                        <option value="Na Lista de Espera">Em Espera</option>
                    </select>
                </div>
            </div>

            {/* Patients Grid */}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] items-start gap-4 xl:gap-5">
                {isLoading ? (
                    Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
                ) : patients.length > 0 ? (
                    patients.map((patient, index) => (
                        <PatientCard
                            key={patient.id}
                            patient={patient}
                            cardRef={index === patients.length - 1 ? lastPatientElementRef : undefined}
                            onViewDetails={openPatientDetails}
                            onAddToWaitlist={openWaitingListModal}
                            onGenerateTerms={openTermsModal}
                        />
                    ))
                ) : (
                    <div className="col-span-full text-center py-20 bg-white rounded-lg shadow-sm border">
                        <FiAlertCircle className="mx-auto h-12 w-12 text-slate-400 mb-4" />
                        <h3 className="text-lg font-medium text-slate-800">Nenhum paciente encontrado</h3>
                        <p className="text-slate-500 mt-1">Tente ajustar seus filtros de busca.</p>
                    </div>
                )}
            </div>

            {isMoreLoading && (
                <div className="flex justify-center items-center py-6 gap-2 text-slate-600">
                    <FiLoader className="animate-spin h-5 w-5" />
                    <span>Carregando mais pacientes...</span>
                </div>
            )}

            {/* --- Modals --- */}
            <AnimatePresence>
                {isDetailModalOpen && selectedPatient && (
                    <PatientDetailModal
                        isOpen={isDetailModalOpen}
                        onClose={closeDetailModal}
                        patient={selectedPatient}
                        isEditing={isEditing}
                        editedPatient={editedPatient}
                        onEditToggle={() => setIsEditing(!isEditing)}
                        onInputChange={handleInputChange}
                        onSaveChanges={handleUpdatePatient}
                        onDelete={handleDeletePatient}
                    />
                )}

                {isWaitingListModalOpen && patientToWait && (
                    <WaitingListModal
                        isOpen={isWaitingListModalOpen}
                        onClose={closeWaitingListModal}
                        patientName={patientToWait.nome}
                        clinicOptions={clinicOptions}
                        selectedClinic={selectedClinic}
                        onClinicChange={setSelectedClinic}
                        onConfirm={confirmAddToWaitingList}
                    />
                )}

                {isTermsModalOpen && currentPatientIdForTerms && (
                    <ConsentModal
                        onClose={() => setIsTermsModalOpen(false)}
                        onConfirm={handleGenerateTerm}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

// --- Sub-components ---

const getStatusChipClass = (status: Patient['status']) => {
    switch (status) {
        case "ATIVO": return "bg-emerald-100 text-emerald-800";
        case "FALECIDO": return "bg-red-100 text-red-800";
        case "INATIVO": return "bg-slate-200 text-slate-800";
        case "Na Lista de Espera": return "bg-amber-100 text-amber-800";
        default: return "bg-slate-100 text-slate-800";
    }
};

const SkeletonCard = () => (
    <div aria-hidden="true" className="animate-pulse rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-100" />
            <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-4 w-16 rounded-full bg-slate-100" />
            </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
            {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="space-y-1.5">
                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                    <div className="h-4 w-3/4 rounded bg-slate-200" />
                </div>
            ))}
        </div>
    </div>
);

const formatBirthDate = (value: string | null | undefined) => {
    const date = typeof value === "string" ? value.trim() : undefined;
    const isoDate = date?.match(/^(\d{4})-(\d{2})-(\d{2})(?=$|T| )/);
    if (isoDate) {
        const [, year, month, day] = isoDate;
        return `${day}/${month}/${year}`;
    }
    return date && /^\d{2}\/\d{2}\/\d{4}$/.test(date) ? date : undefined;
};

const CardField = ({ label, value }: { label: string; value?: string | number | null }) => (
    <div className="min-w-0">
        <dt className="text-xs font-medium text-slate-500">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium tabular-nums text-slate-800 [overflow-wrap:anywhere]">
            {String(value ?? "").trim() || "—"}
        </dd>
    </div>
);

const PatientCard = ({ patient, cardRef, onViewDetails, onAddToWaitlist, onGenerateTerms }: PatientCardProps) => {
    const name = patient.nome?.trim() || "Nome não informado";
    const observation = patient.observacao?.trim() || patient.observacoes?.trim();

    return (
        <article ref={cardRef} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
            <header className="flex items-start gap-3">
                <div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 font-semibold text-sky-700">
                    {name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                    <h2 className="font-semibold leading-snug text-slate-900 [overflow-wrap:anywhere]">{name}</h2>
                    <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${getStatusChipClass(patient.status)}`}>
                        {patient.status || "Status não informado"}
                    </span>
                </div>
                <PatientActionsMenu
                    patient={patient}
                    onViewDetails={onViewDetails}
                    onAddToWaitlist={onAddToWaitlist}
                    onGenerateTerms={onGenerateTerms}
                />
            </header>
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-slate-100 pt-3">
                <CardField label="Matrícula" value={patient.matricula} />
                <CardField label="Nascimento" value={formatBirthDate(patient.nascimento)} />
                <CardField label="CPF" value={patient.cpf} />
                <CardField label="RG" value={patient.rg} />
                <CardField label="Celular" value={patient.celular} />
                <CardField label="Tel. residencial" value={patient.telResidencial} />
            </dl>
            {observation && (
                <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2.5">
                    <h3 className="text-xs font-semibold text-slate-700">Observação</h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere]">{observation}</p>
                </div>
            )}
        </article>
    );
};

const PatientActionsMenu = ({ patient, onViewDetails, onAddToWaitlist, onGenerateTerms }: PatientActionsMenuProps) => (
    <Menu as="div" className="relative shrink-0 text-left">
        <Menu.Button aria-label={`Ações de ${patient.nome || "paciente"}`} className="p-2 rounded-full hover:bg-slate-100 text-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <FiMoreVertical size={20} />
        </Menu.Button>
        <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
        >
            <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right bg-white divide-y divide-slate-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-30">
                <div className="px-1 py-1">
                    <Menu.Item>
                        {({ active }) => (
                            <button onClick={() => onViewDetails(patient)} className={`${active ? 'bg-blue-500 text-white' : 'text-slate-900'} group flex rounded-md items-center w-full px-2 py-2 text-sm`}>
                                <FiEye className="mr-2 h-5 w-5" /> Ver / Editar Detalhes
                            </button>
                        )}
                    </Menu.Item>
                    <Menu.Item>
                        {({ active }) => (
                            <button onClick={() => onAddToWaitlist(patient)} className={`${active ? 'bg-blue-500 text-white' : 'text-slate-900'} group flex rounded-md items-center w-full px-2 py-2 text-sm`}>
                                <FiPlus className="mr-2 h-5 w-5" /> Adicionar à Espera
                            </button>
                        )}
                    </Menu.Item>
                </div>
                <div className="px-1 py-1">
                    <Menu.Item>
                        {({ active }) => (
                            <button onClick={() => onGenerateTerms(patient.id)} className={`${active ? 'bg-blue-500 text-white' : 'text-slate-900'} group flex rounded-md items-center w-full px-2 py-2 text-sm`}>
                                <FiFileText className="mr-2 h-5 w-5" /> Gerar termo de consentimento
                            </button>
                        )}
                    </Menu.Item>
                </div>
            </Menu.Items>
        </Transition>
    </Menu>
);

const PatientDetailModal = ({ isOpen, onClose, patient, isEditing, onEditToggle, onInputChange, onSaveChanges, onDelete, editedPatient }: PatientDetailModalProps) => (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div className="flex items-end sm:items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 bg-black bg-opacity-60 transition-opacity"
                aria-hidden="true"
                onClick={onClose}
            ></motion.div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 50, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full"
            >
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                        <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                            <FiUser className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                            <h3 className="text-xl leading-6 font-bold text-slate-900" id="modal-title">
                                {isEditing ? `Editando: ${patient.nome}` : `Detalhes de: ${patient.nome}`}
                            </h3>
                            <div className="mt-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                                {isEditing ? (
                                    <EditPatientForm patient={editedPatient} onInputChange={onInputChange} />
                                ) : (
                                    <ViewPatientDetails patient={patient} />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-slate-50 px-4 py-3 sm:px-6 flex flex-col-reverse sm:flex-row sm:justify-between">
                    <div>
                        {!isEditing && (
                             <button type="button" onClick={onDelete} className="mt-3 sm:mt-0 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 sm:w-auto sm:text-sm">
                                <FiTrash2 className="mr-2 h-5 w-5"/> Excluir
                            </button>
                        )}
                    </div>
                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                        {isEditing ? (
                            <>
                                <button type="button" onClick={onEditToggle} className="w-full inline-flex justify-center rounded-md border border-slate-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 sm:w-auto sm:text-sm">
                                    <FiX className="mr-2 h-5 w-5"/> Cancelar
                                </button>
                                <button type="button" onClick={onSaveChanges} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:w-auto sm:text-sm">
                                    <FiSave className="mr-2 h-5 w-5"/> Salvar Alterações
                                </button>
                            </>
                        ) : (
                            <>
                                <button type="button" onClick={onClose} className="mt-3 sm:mt-0 w-full inline-flex justify-center rounded-md border border-slate-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 sm:w-auto sm:text-sm">
                                    Fechar
                                </button>
                                <button type="button" onClick={onEditToggle} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:w-auto sm:text-sm">
                                    <FiEdit className="mr-2 h-5 w-5"/> Editar
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    </div>
);

const ViewPatientDetails = ({ patient }: ViewPatientDetailsProps) => (
    <div className="space-y-6 text-sm">
        <DetailSection title="Informações Pessoais">
            <DetailItem label="Nome Completo" value={patient.nome} />
            <DetailItem label="Nome Social" value={patient.nomeSocial ?? undefined} />
            <DetailItem label="CPF" value={patient.cpf} />
            <DetailItem label="RG" value={patient.rg} />
            <DetailItem label="Nascimento" value={formatBirthDate(patient.nascimento)} />
            <DetailItem label="Sexo" value={patient.sexo} />
            <DetailItem label="Estado Civil" value={patient.estadoCivil} />
            <DetailItem label="Nacionalidade" value={patient.nacionalidade} />
            <DetailItem label="Profissão" value={patient.profissao} />
        </DetailSection>
        <DetailSection title="Informações de Contato">
            <DetailItem label="Celular" value={patient.celular} />
            <DetailItem label="Tel. Residencial" value={patient.telResidencial} />
            <DetailItem label="Tel. Comercial" value={patient.telComercial} />
            <DetailItem label="Email" value={patient.email} />
        </DetailSection>
        <DetailSection title="Endereço Residencial">
            <p className="text-slate-700 col-span-2">{`${patient.residencial.endereco}, ${patient.residencial.numero} - ${patient.residencial.bairro}, ${patient.residencial.cidade} - ${patient.residencial.uf}, CEP: ${patient.residencial.cep}`}</p>
        </DetailSection>
        {patient.comercial?.endereco && <DetailSection title="Endereço Comercial"><p className="text-slate-700 col-span-2">{`${patient.comercial.endereco}, ${patient.comercial.numero} - ${patient.comercial.bairro}, ${patient.comercial.cidade} - ${patient.comercial.uf}, CEP: ${patient.comercial.cep}`}</p></DetailSection>}
        {patient.hasCompanion && (
            <DetailSection title={patient.companionIsLegalRepresentative === false ? "Acompanhante" : "Responsável legal"}>
                <DetailItem label="Nome" value={patient.companionName} />
                {patient.companionIsLegalRepresentative !== false && (
                    <>
                        <DetailItem label="Nome Social" value={patient.companionSocialName ?? undefined} />
                        <DetailItem label="Nascimento" value={formatBirthDate(patient.companionBirthDate)} />
                    </>
                )}
                <DetailItem label="CPF" value={patient.companionCPF} />
                <DetailItem label="RG" value={patient.companionRG} />
            </DetailSection>
        )}
    </div>
);

const EditPatientForm = ({ patient, onInputChange }: EditPatientFormProps) => {
    if (!patient) return null;
    const isLegalRepresentative = patient.companionIsLegalRepresentative ?? !!patient.hasCompanion;
    const companionRole = isLegalRepresentative ? "responsável" : "acompanhante";
    return (
        <div className="space-y-4 text-sm">
            <h4 className="font-semibold text-slate-800 border-b pb-2">Informações Pessoais e Contato</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Nome" name="nome" value={patient.nome || ''} onChange={onInputChange} />
                <FormInput label="Nome Social (opcional)" name="nomeSocial" value={patient.nomeSocial ?? ''} onChange={onInputChange} />
                <FormInput label="CPF" name="cpf" value={patient.cpf || ''} onChange={onInputChange} />
                <FormInput label="Email" name="email" value={patient.email || ''} onChange={onInputChange} />
                <FormInput label="Celular" name="celular" value={patient.celular || ''} onChange={onInputChange} />
                {/* --- CAMPO DE PRONTUÁRIO/MATRÍCULA ADICIONADO --- */}
                <FormInput label="Prontuário/Matrícula" name="matricula" value={patient.matricula || ''} onChange={onInputChange} />
                {/* --- CAMPO DE TELEFONE RESIDENCIAL ADICIONADO --- */}
                <FormInput label="Telefone Residencial" name="telResidencial" value={patient.telResidencial || ''} onChange={onInputChange} />
                <FormInput label="Status" name="status" value={patient.status || ''} onChange={onInputChange} type="select">
                    <option value="ATIVO">Ativo</option>
                    <option value="INATIVO">Inativo</option>
                    <option value="FALECIDO">Falecido</option>
                </FormInput>
            </div>

            {/* --- CAMPO DE OBSERVAÇÃO ADICIONADO --- */}
            <h4 className="font-semibold text-slate-800 border-b pb-2 pt-4">Observação</h4>
            <div className="grid grid-cols-1">
                 <FormInput
                    label="Observação do Paciente"
                    name="observacao"
                    value={patient.observacao || ''}
                    onChange={onInputChange}
                    type="textarea"
                    rows={4}
                />
            </div>

            <h4 className="font-semibold text-slate-800 border-b pb-2 pt-4">Endereço Residencial</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Endereço" name="residencial.endereco" value={patient.residencial?.endereco || ''} onChange={onInputChange} />
                <FormInput label="Número" name="residencial.numero" value={patient.residencial?.numero || ''} onChange={onInputChange} />
                <FormInput label="Bairro" name="residencial.bairro" value={patient.residencial?.bairro || ''} onChange={onInputChange} />
                <FormInput label="Cidade" name="residencial.cidade" value={patient.residencial?.cidade || ''} onChange={onInputChange} />
                <FormInput label="UF" name="residencial.uf" value={patient.residencial?.uf || ''} onChange={onInputChange} />
                <FormInput label="CEP" name="residencial.cep" value={patient.residencial?.cep || ''} onChange={onInputChange} />
            </div>

            <h4 className="font-semibold text-slate-800 border-b pb-2 pt-4">Acompanhante / Responsável</h4>
            <div className="flex items-center gap-3 py-2">
                <input
                    type="checkbox"
                    id="hasCompanionEdit"
                    name="hasCompanion"
                    checked={!!patient.hasCompanion}
                    onChange={onInputChange}
                    className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="hasCompanionEdit" className="text-sm font-medium text-slate-700 cursor-pointer">
                    O paciente possui um acompanhante/responsável?
                </label>
            </div>

            <AnimatePresence>
                {patient.hasCompanion && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginTop: '1rem' }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.3 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-hidden pl-4 border-l-2 border-slate-200"
                    >
                        <label className="flex items-center gap-3 font-medium text-slate-700 md:col-span-2">
                            <input type="checkbox" name="companionIsLegalRepresentative" checked={isLegalRepresentative} onChange={onInputChange} className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                            É o responsável legal do paciente
                        </label>
                        <FormInput label={`Nome do ${companionRole}`} name="companionName" value={patient.companionName || ''} onChange={onInputChange} />
                        {isLegalRepresentative && (
                            <>
                                <FormInput label="Nome social do responsável (opcional)" name="companionSocialName" value={patient.companionSocialName ?? ''} onChange={onInputChange} />
                                <FormInput label="Nascimento do responsável (opcional)" name="companionBirthDate" value={patient.companionBirthDate?.slice(0, 10) ?? ''} onChange={onInputChange} type="date" />
                            </>
                        )}
                        <FormInput label={`CPF do ${companionRole}`} name="companionCPF" value={patient.companionCPF || ''} onChange={onInputChange} />
                        <FormInput label={`RG do ${companionRole}`} name="companionRG" value={patient.companionRG || ''} onChange={onInputChange} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};


const DetailSection = ({ title, children }: DetailSectionProps) => (
    <div>
        <h4 className="font-semibold text-slate-800 border-b pb-2 mb-3">{title}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">{children}</div>
    </div>
);

const DetailItem = ({ label, value }: DetailItemProps) => (
    <div className="flex flex-col">
        <span className="font-medium text-slate-500">{label}</span>
        <span className="text-slate-700">{value || 'Não informado'}</span>
    </div>
);

const FormInput = ({ label, name, value, onChange, type = "text", className = "", children, rows = 3 }: FormInputProps) => (
    <div className={className}>
        <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
        {type === 'select' ? (
            <select
                name={name}
                value={value}
                onChange={onChange}
                className="block w-full border border-slate-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
                {children}
            </select>
        ) : type === 'textarea' ? (
            <textarea
                name={name}
                value={value}
                onChange={onChange}
                rows={rows}
                className="block w-full border border-slate-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
        ) : (
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                className="block w-full border border-slate-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
        )}
    </div>
);

const WaitingListModal = ({ isOpen, onClose, patientName, clinicOptions, selectedClinic, onClinicChange, onConfirm }: WaitingListModalProps) => (
    <Transition show={isOpen} as={Fragment}>
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen">
                <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
                    <div className="fixed inset-0 bg-black bg-opacity-60" onClick={onClose}></div>
                </Transition.Child>
                <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
                    <div className="bg-white rounded-lg shadow-xl transform transition-all max-w-md w-full p-6">
                        <h3 className="text-lg font-medium text-slate-900">Adicionar à Lista de Espera</h3>
                        <p className="text-sm text-slate-500 mt-2">Selecione a clínica para encaminhar <strong>{patientName}</strong>.</p>
                        <div className="mt-4">
                            <label htmlFor="clinic-select" className="block text-sm font-medium text-slate-700">Clínica</label>
                            <select id="clinic-select" value={selectedClinic} onChange={(e) => onClinicChange(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                                <option value="">Selecione uma clínica</option>
                                {clinicOptions.map((clinic: string) => <option key={clinic} value={clinic}>{clinic}</option>)}
                            </select>
                        </div>
                        <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                            <button type="button" onClick={onConfirm} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:col-start-2 sm:text-sm">Confirmar</button>
                            <button type="button" onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 sm:mt-0 sm:col-start-1 sm:text-sm">Cancelar</button>
                        </div>
                    </div>
                </Transition.Child>
            </div>
        </div>
    </Transition>
);

export default ListagemPage;
