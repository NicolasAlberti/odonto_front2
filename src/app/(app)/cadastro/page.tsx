"use client";

import React, { useState, useEffect, ChangeEvent, Fragment } from "react";
import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { UserPlus, ArrowLeft, ArrowRight, Check, UploadCloud, X, User, MapPin, Building, FileText, Download, CircleUserRound, Trash2 } from 'lucide-react';
import { saveAs } from "file-saver";

// --- Interfaces e Tipos ---

interface Address {
    endereco: string;
    numero: string;
    bairro: string;
    complemento: string;
    cidade: string;
    uf: string;
    cep: string;
}

interface GenerateTermsResponse {
    consent_data_pdf: string | null;
    consent_explained_pdf: string | null;
    minor_age_pdf: string | null;
    [key: string]: string | null; // Index signature
}

// Tipos para as Props dos Componentes
type InputProps = {
    id: string;
    label: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    placeholder?: string;
    icon?: React.ElementType;
    type?: string;
    required?: boolean;
    disabled?: boolean;
    className?: string;
};

type SelectProps = {
    id: string;
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    children: React.ReactNode;
    required?: boolean;
    className?: string;
};

type AvatarUploadProps = {
    avatarPreview: string | null;
    handleAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void;
    handleRemoveAvatar: () => void;
};

type WelcomeStepProps = {
    onNext: () => void;
};

type InformacoesGeraisProps = {
    status: string;
    setStatus: (value: string) => void;
    dataCadastro: string;
    nascimento: string;
    setNascimento: (value: string) => void;
    idade: number | null;
    profissao: string;
    setProfissao: (value: string) => void;
    estadoCivil: string;
    setEstadoCivil: (value: string) => void;
    nome: string;
    setNome: (value: string) => void;
    cpf: string;
    setCpf: (value: string) => void;
    rg: string;
    setRg: (value: string) => void;
    nacionalidade: string;
    setNacionalidade: (value: string) => void;
    sexo: string;
    setSexo: (value: string) => void;
    telResidencial: string;
    setTelResidencial: (value: string) => void;
    telComercial: string;
    setTelComercial: (value: string) => void;
    celular: string;
    setCelular: (value: string) => void;
    email: string;
    setEmail: (value: string) => void;
    hasCompanion: boolean;
    setHasCompanion: (value: boolean) => void;
    companionName: string;
    setCompanionName: (value: string) => void;
    companionCPF: string;
    setCompanionCPF: (value: string) => void;
    companionRG: string;
    setCompanionRG: (value: string) => void;
    avatarPreview: string | null;
    handleAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void;
    handleRemoveAvatar: () => void;
    matricula: string;
    setMatricula: (value: string) => void;
    operadora: string;
    setOperadora: (value: string) => void;
    observacao: string;
    setObservacao: (value: string) => void;
};

type EnderecoProps = {
    residencial: Address;
    setResidencial: React.Dispatch<React.SetStateAction<Address>>;
    comercial: Address;
    setComercial: React.Dispatch<React.SetStateAction<Address>>;
    handleBuscarCEP: (cep: string, tipo: 'residencial' | 'comercial') => void;
};

type TermsModalProps = {
    onClose: () => void;
    onConfirm: (selectedTerms: string[]) => void;
};


// --- Componentes Auxiliares ---

const Input = ({ id, label, value, onChange, placeholder, icon: Icon, type = "text", required = false, disabled = false, className = "" }: InputProps) => (
    <div className={`relative ${className}`}>
        <label htmlFor={id} className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <div className="relative">
            {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />}
            <input
                id={id}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                className={`w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none ${Icon ? 'pl-10' : 'pl-4'} pr-4 text-slate-800 placeholder:text-slate-400`}
            />
        </div>
    </div>
);

const Select = ({ id, label, value, onChange, children, required = false, className = "" }: SelectProps) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <select
            id={id}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pl-3 pr-10 text-slate-800 transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
        >
            {children}
        </select>
    </div>
);

const AvatarUpload = ({ avatarPreview, handleAvatarChange, handleRemoveAvatar }: AvatarUploadProps) => (
    <div className="flex flex-col items-center gap-4">
        <div className="relative">
            {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar Preview" className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-lg" />
            ) : (
                <div className="h-32 w-32 rounded-full bg-slate-200 flex items-center justify-center border-4 border-white shadow-lg">
                    <CircleUserRound className="h-16 w-16 text-slate-400" />
                </div>
            )}
            {avatarPreview && (
                 <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="absolute -top-1 -right-1 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow-md transition-transform hover:scale-110 hover:bg-red-600"
                    aria-label="Remove avatar"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            )}
        </div>
        <label htmlFor="avatar-upload" className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
            <div className="flex items-center gap-2">
                <UploadCloud className="h-4 w-4" />
                <span>{avatarPreview ? 'Trocar Foto' : 'Enviar Foto'}</span>
            </div>
            <input id="avatar-upload" type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
        </label>
    </div>
);


// --- Componentes de Etapa ---

const WelcomeStep = ({ onNext }: WelcomeStepProps) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col lg:flex-row items-center justify-start lg:justify-center gap-12 min-h-[80vh] p-4 pt-16 lg:pt-4"
    >
        {/* Lado Esquerdo: Ilustração */}
        <div className="w-full lg:w-1/2 flex justify-center items-center">
            <div className="relative w-[350px] h-[350px]">
                 {/* Blobs Decorativos */}
                <div className="absolute top-0 left-1/4 w-32 h-32 bg-blue-200 rounded-full filter blur-2xl opacity-50 animate-blob"></div>
                <div className="absolute top-0 right-1/4 w-32 h-32 bg-emerald-200 rounded-full filter blur-2xl opacity-50 animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-8 left-1/2 w-32 h-32 bg-indigo-200 rounded-full filter blur-2xl opacity-50 animate-blob animation-delay-4000"></div>

                <div className="relative z-10 flex items-center justify-center h-full">
                    <div className="p-10 bg-white/50 backdrop-blur-xl rounded-full border border-white/30 shadow-2xl">
                        <div className="p-8 bg-white rounded-full shadow-inner">
                            <UserPlus className="w-24 h-24 text-blue-600" />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Lado Direito: Conteúdo */}
        <div className="w-full lg:w-1/2 text-center lg:text-left">
            <span className="text-base font-semibold text-blue-600 uppercase tracking-wider">Sistema de Gestão Clínica</span>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mt-2 mb-5">Cadastro de Paciente</h1>
            <p className="text-lg text-slate-500 mb-10 max-w-xl mx-auto lg:mx-0">
                Inicie um novo registro de forma rápida e segura. O processo é dividido em etapas para garantir a precisão das informações.
            </p>
            <button
                onClick={onNext}
                className="group flex items-center justify-center lg:justify-start gap-3 bg-blue-600 text-white px-8 py-4 rounded-xl shadow-lg hover:bg-blue-700 transition-all transform hover:scale-105 font-semibold text-lg mx-auto lg:mx-0"
            >
                Iniciar Cadastro
                <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
            </button>
        </div>
    </motion.div>
);

const InformacoesGerais = (props: InformacoesGeraisProps) => {
    const {
        status, setStatus, dataCadastro, nascimento, setNascimento, idade, profissao, setProfissao,
        estadoCivil, setEstadoCivil, nome, setNome, cpf, setCpf, rg, setRg, nacionalidade,
        setNacionalidade, sexo, setSexo, telResidencial, setTelResidencial,
        telComercial, setTelComercial, celular, setCelular, email, setEmail,
        hasCompanion, setHasCompanion, companionName, setCompanionName, companionCPF, setCompanionCPF, companionRG, setCompanionRG,
        avatarPreview, handleAvatarChange, handleRemoveAvatar,
        matricula, setMatricula, operadora, setOperadora, observacao, setObservacao
    } = props;

    return (
        <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold text-slate-800">Informações Gerais</h2>
                <p className="text-slate-500 mt-1">Preencha os dados pessoais do paciente.</p>
            </div>
            <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center bg-slate-50 p-6 rounded-xl border">
                    <div className="md:col-span-1 flex justify-center">
                       <AvatarUpload
                            avatarPreview={avatarPreview}
                            handleAvatarChange={handleAvatarChange}
                            handleRemoveAvatar={handleRemoveAvatar}
                       />
                    </div>
                    <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                        <Input id="nome" label="Nome Completo" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Digite o nome completo" className="sm:col-span-2" />
                        <Input id="nascimento" label="Data de Nascimento" value={nascimento} onChange={(e) => setNascimento(e.target.value)} type="date" />
                        <div className="relative">
                            <label className="block text-sm font-medium text-slate-600 mb-1">Idade</label>
                            <div className="flex items-center h-11 rounded-lg border border-slate-300 bg-slate-100 px-4 text-slate-700">
                                {idade !== null ? `${idade} anos` : 'Preencha a data'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
                    <Input id="matricula" label="Matrícula" value={matricula} onChange={(e) => setMatricula(e.target.value)} placeholder="Digite a matrícula" />
                    <Input id="cpf" label="CPF" value={cpf} onChange={(e) => setCpf(e.target.value)} placeholder="000.000.000-00" />
                    <Input id="rg" label="RG" value={rg} onChange={(e) => setRg(e.target.value)} placeholder="00.000.000-0" />
                    <Input id="nacionalidade" label="Nacionalidade" value={nacionalidade} onChange={(e) => setNacionalidade(e.target.value)} placeholder="Ex: Brasileiro(a)" />
                    <Select id="sexo" label="Sexo" value={sexo} onChange={(e) => setSexo(e.target.value)}>
                        <option value="">Selecione...</option>
                        <option value="MASCULINO">Masculino</option>
                        <option value="FEMININO">Feminino</option>
                        <option value="OUTRO">Outro</option>
                    </Select>
                    <Select id="estadoCivil" label="Estado Civil" value={estadoCivil} onChange={(e) => setEstadoCivil(e.target.value)}>
                        <option value="">Selecione...</option>
                        <option value="SOLTEIRO">Solteiro(a)</option>
                        <option value="CASADO">Casado(a)</option>
                        <option value="DIVORCIADO">Divorciado(a)</option>
                        <option value="VIUVO">Viúvo(a)</option>
                        <option value="UNIAO_ESTAVEL">União Estável</option>
                    </Select>
                    <Input id="profissao" label="Profissão" value={profissao} onChange={(e) => setProfissao(e.target.value)} placeholder="Digite a profissão" />
                </div>

                <div className="border-t pt-6">
                    <h3 className="text-xl font-semibold text-slate-700 mb-4">Contato</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
                        <Input id="celular" label="Celular" value={celular} onChange={(e) => setCelular(e.target.value)} placeholder="(00) 00000-0000" />
                        <Input id="operadora" label="Operadora" value={operadora} onChange={(e) => setOperadora(e.target.value)} placeholder="Ex: Vivo, Claro" />
                        <Input id="telResidencial" label="Telefone Residencial" value={telResidencial} onChange={(e) => setTelResidencial(e.target.value)} placeholder="(00) 0000-0000" />
                        <Input id="telComercial" label="Telefone Comercial" value={telComercial} onChange={(e) => setTelComercial(e.target.value)} placeholder="(00) 0000-0000" />
                        <Input id="email" label="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="exemplo@email.com" type="email" className="sm:col-span-2" />
                    </div>
                </div>

                <div className="border-t pt-6">
                    <div className="flex items-center gap-4">
                        <input
                            type="checkbox"
                            id="hasCompanion"
                            checked={hasCompanion}
                            onChange={(e) => setHasCompanion(e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="hasCompanion" className="text-lg font-semibold text-slate-700">O paciente possui um acompanhante/responsável?</label>
                    </div>
                       <AnimatePresence>
                           {hasCompanion && (
                               <motion.div
                                   initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                   animate={{ opacity: 1, height: 'auto', marginTop: '24px' }}
                                   exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                   transition={{ duration: 0.3 }}
                                   className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4 overflow-hidden"
                               >
                                   <Input id="companionName" label="Nome do Responsável" value={companionName} onChange={(e) => setCompanionName(e.target.value)} placeholder="Nome completo" className="sm:col-span-3" />
                                   <Input id="companionCPF" label="CPF do Responsável" value={companionCPF} onChange={(e) => setCompanionCPF(e.target.value)} placeholder="000.000.000-00" />
                                   <Input id="companionRG" label="RG do Responsável" value={companionRG} onChange={(e) => setCompanionRG(e.target.value)} placeholder="00.000.000-0" />
                               </motion.div>
                           )}
                       </AnimatePresence>
                </div>

                <div className="border-t pt-6">
                    <label htmlFor="observacao" className="block text-lg font-semibold text-slate-700 mb-2">Observação</label>
                    <textarea
                        id="observacao"
                        value={observacao}
                        onChange={(e) => setObservacao(e.target.value)}
                        placeholder="Adicione qualquer observação relevante sobre o paciente aqui..."
                        className="w-full h-24 rounded-lg border border-slate-300 bg-slate-50 p-4 transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none text-slate-800 placeholder:text-slate-400"
                    />
                </div>
            </div>
        </motion.div>
    );
};

const Endereco = ({ residencial, setResidencial, comercial, setComercial, handleBuscarCEP }: EnderecoProps) => {
    const handleResidencialChange = (field: keyof Address, value: string) => setResidencial(prev => ({ ...prev, [field]: value }));
    const handleComercialChange = (field: keyof Address, value: string) => setComercial(prev => ({ ...prev, [field]: value }));

    return (
        <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold text-slate-800">Endereço</h2>
                <p className="text-slate-500 mt-1">Informe os endereços residencial e comercial.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Endereço Residencial */}
                <div className="space-y-4 p-6 bg-slate-50 rounded-xl border">
                    <div className="flex items-center gap-3">
                        <MapPin className="h-6 w-6 text-blue-600" />
                        <h3 className="text-xl font-semibold text-slate-700">Endereço Residencial</h3>
                    </div>
                    <div className="relative">
                        <Input id="cep-residencial" label="CEP" value={residencial.cep} onChange={(e) => handleResidencialChange('cep', e.target.value)} placeholder="Digite o CEP" />
                        <button type="button" onClick={() => handleBuscarCEP(residencial.cep, 'residencial')} className="absolute right-1 bottom-1 bg-blue-500 text-white px-3 py-1.5 rounded-md text-xs font-semibold hover:bg-blue-600 transition">Buscar</button>
                    </div>
                    <Input id="endereco-residencial" label="Endereço" value={residencial.endereco} onChange={(e) => handleResidencialChange('endereco', e.target.value)} placeholder="Rua, Av, etc." />
                    <div className="grid grid-cols-3 gap-4">
                        <Input id="numero-residencial" label="Número" value={residencial.numero} onChange={(e) => handleResidencialChange('numero', e.target.value)} placeholder="Nº" className="col-span-1" />
                        <Input id="bairro-residencial" label="Bairro" value={residencial.bairro} onChange={(e) => handleResidencialChange('bairro', e.target.value)} placeholder="Bairro" className="col-span-2" />
                    </div>
                    <Input id="complemento-residencial" label="Complemento" value={residencial.complemento} onChange={(e) => handleResidencialChange('complemento', e.target.value)} placeholder="Apto, Bloco, etc." />
                    <div className="grid grid-cols-3 gap-4">
                        <Input id="cidade-residencial" label="Cidade" value={residencial.cidade} onChange={(e) => handleResidencialChange('cidade', e.target.value)} placeholder="Cidade" className="col-span-2" />
                        <Input id="uf-residencial" label="UF" value={residencial.uf} onChange={(e) => handleResidencialChange('uf', e.target.value)} placeholder="UF" className="col-span-1" />
                    </div>
                </div>

                {/* Endereço Comercial */}
                <div className="space-y-4 p-6 bg-slate-50 rounded-xl border">
                    <div className="flex items-center gap-3">
                        <Building className="h-6 w-6 text-emerald-600" />
                        <h3 className="text-xl font-semibold text-slate-700">Endereço Comercial</h3>
                    </div>
                    <div className="relative">
                        <Input id="cep-comercial" label="CEP" value={comercial.cep} onChange={(e) => handleComercialChange('cep', e.target.value)} placeholder="Digite o CEP" />
                        <button type="button" onClick={() => handleBuscarCEP(comercial.cep, 'comercial')} className="absolute right-1 bottom-1 bg-emerald-500 text-white px-3 py-1.5 rounded-md text-xs font-semibold hover:bg-emerald-600 transition">Buscar</button>
                    </div>
                    <Input id="endereco-comercial" label="Endereço" value={comercial.endereco} onChange={(e) => handleComercialChange('endereco', e.target.value)} placeholder="Rua, Av, etc." />
                    <div className="grid grid-cols-3 gap-4">
                        <Input id="numero-comercial" label="Número" value={comercial.numero} onChange={(e) => handleComercialChange('numero', e.target.value)} placeholder="Nº" className="col-span-1" />
                        <Input id="bairro-comercial" label="Bairro" value={comercial.bairro} onChange={(e) => handleComercialChange('bairro', e.target.value)} placeholder="Bairro" className="col-span-2" />
                    </div>
                    <Input id="complemento-comercial" label="Complemento" value={comercial.complemento} onChange={(e) => handleComercialChange('complemento', e.target.value)} placeholder="Sala, Andar, etc." />
                    <div className="grid grid-cols-3 gap-4">
                        <Input id="cidade-comercial" label="Cidade" value={comercial.cidade} onChange={(e) => handleComercialChange('cidade', e.target.value)} placeholder="Cidade" className="col-span-2" />
                        <Input id="uf-comercial" label="UF" value={comercial.uf} onChange={(e) => handleComercialChange('uf', e.target.value)} placeholder="UF" className="col-span-1" />
                    </div>
                </div>
            </div>
        </motion.div>
    );
};


const TermsModal = ({ onClose, onConfirm }: TermsModalProps) => {
    const [selectedTerms, setSelectedTerms] = useState<string[]>([]);
    const allTerms = [
        { id: 'Termo de Consentimento de Tratamento de Dados', label: 'Termo de Consentimento de Dados' },
        { id: 'Termo de Livre Esclarecimento', label: 'Termo de Consentimento Esclarecido' },
        { id: 'Termo para Menor de Idade', label: 'Termo para Menor de Idade' },
    ];

    const handleToggleTerm = (termId: string) => {
        setSelectedTerms(prev =>
            prev.includes(termId) ? prev.filter(id => id !== termId) : [...prev, termId]
        );
    };

    const handleConfirm = () => {
        onConfirm(selectedTerms);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8"
            >
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Gerar Termos</h2>
                        <p className="text-slate-500 mt-1">Selecione os termos para gerar e baixar em PDF.</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
                        <X className="h-7 w-7" />
                    </button>
                </div>

                <div className="space-y-4 my-8">
                    {allTerms.map(term => (
                        <label key={term.id} htmlFor={term.id} className="flex items-center gap-4 p-4 rounded-lg border hover:bg-slate-50 cursor-pointer transition">
                            <input
                                type="checkbox"
                                id={term.id}
                                checked={selectedTerms.includes(term.id)}
                                onChange={() => handleToggleTerm(term.id)}
                                className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 shrink-0"
                            />
                            <span className="font-medium text-slate-700">{term.label}</span>
                        </label>
                    ))}
                </div>

                <div className="flex justify-end gap-4">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition font-semibold"
                    >
                        Pular
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={selectedTerms.length === 0}
                        className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-semibold disabled:bg-emerald-300 disabled:cursor-not-allowed"
                    >
                        <Download className="h-5 w-5" />
                        Gerar e Baixar
                    </button>
                </div>
            </motion.div>
        </div>
    );
};


// --- Componente Principal ---
const CadastroPage = () => {
    // --- State Management ---
    const [status, setStatus] = useState("ATIVO");
    const [dataCadastro, setDataCadastro] = useState("");
    const [nascimento, setNascimento] = useState("");
    const [idade, setIdade] = useState<number | null>(null);
    const [profissao, setProfissao] = useState("");
    const [estadoCivil, setEstadoCivil] = useState("");
    const [nome, setNome] = useState("");
    const [cpf, setCpf] = useState("");
    const [rg, setRg] = useState("");
    const [nacionalidade, setNacionalidade] = useState("");
    const [sexo, setSexo] = useState("");
    const [email, setEmail] = useState("");
    const [telResidencial, setTelResidencial] = useState("");
    const [telComercial, setTelComercial] = useState("");
    const [celular, setCelular] = useState("");
    const [avatar, setAvatar] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [hasCompanion, setHasCompanion] = useState(false);
    const [companionName, setCompanionName] = useState("");
    const [companionCPF, setCompanionCPF] = useState("");
    const [companionRG, setCompanionRG] = useState("");
    
    const [matricula, setMatricula] = useState("");
    const [operadora, setOperadora] = useState("");
    const [observacao, setObservacao] = useState("");

    const [currentStep, setCurrentStep] = useState(0); // 0: Welcome, 1: Gerais, 2: Endereco
    
    const [residencial, setResidencial] = useState<Address>({
        endereco: "", numero: "", bairro: "", complemento: "", cidade: "", uf: "", cep: "",
    });
    const [comercial, setComercial] = useState<Address>({
        endereco: "", numero: "", bairro: "", complemento: "", cidade: "", uf: "", cep: "",
    });
    
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const [currentPatientId, setCurrentPatientId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // --- Effects ---
    useEffect(() => {
        const today = new Date();
        setDataCadastro(format(today, "yyyy-MM-dd"));

        if (nascimento) {
            const birthDate = new Date(nascimento);
            if (!isNaN(birthDate.getTime())) {
                let calculatedAge = today.getFullYear() - birthDate.getFullYear();
                const monthDiff = today.getMonth() - birthDate.getMonth();
                if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                    calculatedAge--;
                }
                setIdade(calculatedAge);
            }
        } else {
            setIdade(null);
        }
    }, [nascimento]);

    // --- Handlers ---
    const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setAvatar(file);
            const reader = new FileReader();
            reader.onloadend = () => setAvatarPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveAvatar = () => {
        setAvatar(null);
        setAvatarPreview(null);
    };

    const handleBuscarCEP = async (cep: string, tipo: "residencial" | "comercial") => {
        const sanitizedCEP = cep.replace(/\D/g, "");
        if (sanitizedCEP.length !== 8) {
            alert("CEP inválido!");
            return;
        }
        try {
            const response = await fetch(`https://viacep.com.br/ws/${sanitizedCEP}/json/`);
            const data = await response.json();
            if (data.erro) {
                alert("CEP não encontrado!");
                return;
            }
            const addressData = {
                endereco: data.logradouro || "", bairro: data.bairro || "",
                cidade: data.localidade || "", uf: data.uf || "",
                complemento: data.complemento || "",
            };
            if (tipo === "residencial") {
                setResidencial((prev) => ({ ...prev, ...addressData, cep: cep, numero: "" }));
            } else {
                setComercial((prev) => ({ ...prev, ...addressData, cep: cep, numero: "" }));
            }
        } catch (error) {
            console.error("Erro ao buscar CEP:", error);
            alert("Erro ao buscar CEP.");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const isAddressEmpty = (addr: Address) => !Object.values(addr).some(field => field !== "");

        const formData = {
            status,
            dataCadastro: new Date(dataCadastro).toISOString(),
            nascimento: new Date(nascimento).toISOString(),
            idade,
            profissao,
            estadoCivil,
            nome,
            cpf,
            rg,
            nacionalidade,
            sexo,
            email: email || null,
            telResidencial: telResidencial || null,
            telComercial: telComercial || null,
            celular: celular || null,
            operadora: operadora || null,
            observacao,
            matricula,
            residencial: residencial,
            comercial: isAddressEmpty(comercial) ? null : comercial,
            clinicas: [],
            clinicas_old: [],
            hasCompanion,
            companionName: hasCompanion ? companionName : null,
            companionCPF: hasCompanion ? companionCPF : null,
            companionRG: hasCompanion ? companionRG : null,
        };

        try {
            const response = await fetch("http://10.95.40.183:8000/api/cadastro", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            
            if (response.ok) {
                const data = await response.json();
                alert("Cadastro realizado com sucesso!");
                setCurrentPatientId(data.id);
                setIsTermsModalOpen(true);
            } else {
                const errorData = await response.json();
                console.error("Erro ao realizar o cadastro:", errorData);
                alert(errorData.detail || `Erro ${response.status}: Falha ao realizar o cadastro.`);
            }
        } catch (error: any) {
            console.error("Erro ao enviar o formulário:", error);
            alert("Erro de conexão ao enviar o formulário.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateTerms = async (selectedTerms: string[]) => {
        if (!currentPatientId || selectedTerms.length === 0) {
             handleCloseModalAndReset();
             return;
        }
        setIsLoading(true);
        try {
            const response = await fetch(`http://10.95.40.183:8000/api/generate_terms/${currentPatientId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ terms: selectedTerms }),
            });
            const data: GenerateTermsResponse = await response.json();
            if (response.ok) {
                Object.entries(data).forEach(([key, url]) => {
                    if(url) {
                        const filename = `${key.replace(/_/g, '-').toUpperCase()}.pdf`;
                        saveAs(`http://10.95.40.183:8000${url}`, filename);
                    }
                });
            } else {
                console.error("Erro ao gerar os termos:", data);
                alert("Erro ao gerar os termos.");
            }
        } catch (error: any) {
            console.error("Erro ao gerar os termos:", error);
            alert("Erro de conexão ao gerar os termos.");
        } finally {
            setIsLoading(false);
            handleCloseModalAndReset();
        }
    };
    
    const handleCloseModalAndReset = () => {
        setIsTermsModalOpen(false);
        handleClearForm();
    }

    const handleClearForm = () => {
        setStatus("ATIVO"); setNascimento(""); setIdade(null);
        setProfissao(""); setAvatar(null); setAvatarPreview(null);
        setResidencial({ endereco: "", numero: "", bairro: "", complemento: "", cidade: "", uf: "", cep: "" });
        setComercial({ endereco: "", numero: "", bairro: "", complemento: "", cidade: "", uf: "", cep: "" });
        setCpf(""); setTelResidencial(""); setTelComercial(""); setCelular("");
        setNome(""); setEstadoCivil(""); setRg(""); setNacionalidade(""); setSexo("");
        setEmail(""); setHasCompanion(false); setCompanionName(""); setCompanionCPF(""); setCompanionRG("");
        setMatricula(""); setOperadora(""); setObservacao("");
        setCurrentStep(0);
        setCurrentPatientId(null);
        setIsLoading(false);
    };

    const nextStep = () => setCurrentStep(prev => prev + 1);
    const prevStep = () => setCurrentStep(prev => prev - 1);

    const steps = ["Início", "Informações Gerais", "Endereço"];

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return <InformacoesGerais
                    status={status} setStatus={setStatus} dataCadastro={dataCadastro}
                    nascimento={nascimento} setNascimento={setNascimento}
                    idade={idade} profissao={profissao} setProfissao={setProfissao}
                    estadoCivil={estadoCivil} setEstadoCivil={setEstadoCivil} nome={nome} setNome={setNome}
                    cpf={cpf} setCpf={setCpf} rg={rg} setRg={setRg} nacionalidade={nacionalidade}
                    setNacionalidade={setNacionalidade} sexo={sexo} setSexo={setSexo}
                    telResidencial={telResidencial} setTelResidencial={setTelResidencial}
                    telComercial={telComercial} setTelComercial={setTelComercial} celular={celular}
                    setCelular={setCelular} email={email} setEmail={setEmail}
                    hasCompanion={hasCompanion} setHasCompanion={setHasCompanion}
                    companionName={companionName} setCompanionName={setCompanionName}
                    companionCPF={companionCPF} setCompanionCPF={setCompanionCPF}
                    companionRG={companionRG} setCompanionRG={setCompanionRG}
                    avatarPreview={avatarPreview} handleAvatarChange={handleAvatarChange} handleRemoveAvatar={handleRemoveAvatar}
                    matricula={matricula} setMatricula={setMatricula}
                    operadora={operadora} setOperadora={setOperadora}
                    observacao={observacao} setObservacao={setObservacao}
                />;
            case 2:
                return <Endereco
                    residencial={residencial} setResidencial={setResidencial}
                    comercial={comercial} setComercial={setComercial}
                    handleBuscarCEP={handleBuscarCEP}
                />;
            default:
                return null;
        }
    };

    // --- Render ---
    return (
        <div className="w-full">
             <style>{`
                  @keyframes blob {
                      0% { transform: translate(0px, 0px) scale(1); }
                      33% { transform: translate(30px, -50px) scale(1.1); }
                      66% { transform: translate(-20px, 20px) scale(0.9); }
                      100% { transform: translate(0px, 0px) scale(1); }
                  }
                  .animation-delay-2000 { animation-delay: 2s; }
                  .animation-delay-4000 { animation-delay: 4s; }
                  .animate-blob { animation: blob 7s infinite; }
             `}</style>
            
            <AnimatePresence mode="wait">
                {currentStep === 0 ? (
                    <motion.div key="welcome" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                        <WelcomeStep onNext={nextStep} />
                    </motion.div>
                ) : (
                    <motion.div 
                        key="form"
                        className="w-full max-w-5xl mx-auto"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, transition: { duration: 0.3, delay: 0.2 } }}
                    >
                        {/* Stepper Navigation */}
                        <div className="mb-4">
                            <ol className="flex items-center w-full">
                                {steps.slice(1).map((step, index) => {
                                    const stepIndex = index + 1;
                                    const isCompleted = currentStep > stepIndex;
                                    const isCurrent = currentStep === stepIndex;
                                    return (
                                        <li key={step} className={`flex w-full items-center ${stepIndex < steps.length - 1 ? "after:content-[''] after:w-full after:h-1 after:border-b after:border-slate-300 after:inline-block" : ""}`}>
                                            <div className="flex flex-col items-center text-center px-2">
                                                <span className={`flex items-center justify-center w-10 h-10 rounded-full lg:h-12 lg:w-12 shrink-0 transition-colors duration-300
                                                    ${isCompleted ? 'bg-blue-600 text-white' : isCurrent ? 'bg-blue-100 text-blue-600 border-2 border-blue-600' : 'bg-slate-200 text-slate-500'}`}>
                                                    {isCompleted ? <Check className="w-6 h-6" /> : <span className="font-bold text-lg">{stepIndex}</span>}
                                                </span>
                                                <span className={`mt-2 text-xs font-semibold hidden sm:block ${isCurrent || isCompleted ? 'text-blue-600' : 'text-slate-500'}`}>{step}</span>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                        
                        {/* Content Card */}
                        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-6 sm:p-10">
                            <form onSubmit={handleSubmit}>
                                <AnimatePresence mode="wait">
                                   {renderStepContent()}
                                </AnimatePresence>
                                
                                {/* Navigation Buttons */}
                                <div className="flex justify-between items-center mt-12 pt-6 border-t border-slate-200">
                                    <button
                                        type="button"
                                        onClick={prevStep}
                                        className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-semibold disabled:opacity-50"
                                        disabled={isLoading}
                                    >
                                        <ArrowLeft className="h-5 w-5" /> Voltar
                                    </button>
                                    
                                    {currentStep < steps.length - 1 ? (
                                        <button
                                            type="button"
                                            onClick={nextStep}
                                            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold shadow-md hover:shadow-lg"
                                        >
                                            Próximo <ArrowRight className="h-5 w-5" />
                                        </button>
                                    ) : (
                                        <div className="flex gap-4">
                                            <button
                                                type="button"
                                                onClick={handleClearForm}
                                                className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold disabled:opacity-50"
                                                disabled={isLoading}
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-semibold disabled:bg-emerald-300 flex items-center justify-center w-40"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                                ) : (
                                                    'Salvar Cadastro'
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isTermsModalOpen && (
                    <TermsModal
                        onClose={handleCloseModalAndReset}
                        onConfirm={handleGenerateTerms}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default CadastroPage;
