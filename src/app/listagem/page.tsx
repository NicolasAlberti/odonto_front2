// src/app/listagem/page.tsx

"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FiSearch,
  FiEdit2,
  FiEye,
  FiX,
  FiChevronDown,
  FiUser,
  FiCalendar,
  FiPhone,
  FiMapPin,
  FiBriefcase,
  FiCreditCard,
  FiHome,
  FiFileText,
  FiFilter,
} from "react-icons/fi";
import { Transition } from "@headlessui/react";
import Modal from "@/components/Modal"; // Certifique-se de que o caminho está correto
import { saveAs } from "file-saver";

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
  status: string;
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
  celular: string; // Alterado para lowercase para consistência
  nome: string;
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
  // Dados do acompanhante
  hasCompanion: boolean;
  companionName?: string;
  companionCPF?: string;
  companionRG?: string;
}

interface GenerateTermsResponse {
  consent_data_pdf: string | null;
  consent_explained_pdf: string | null;
  minor_age_pdf: string | null;
}

const ListagemPage = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedPatient, setEditedPatient] = useState<Patient | null>(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ATIVO");

  const [isWaitingListModalOpen, setIsWaitingListModalOpen] = useState(false);
  const [clinicOptions, setClinicOptions] = useState<string[]>([
    "ALTA TECNOLOGIA",
    "ALTA COMPLEXIDADE",
    "BUCOMAXILOFACIAL",
    "COI 1",
    "COI 2",
    "COI 3",
    "CLÍNICA INFANTIL",
    "DIAGNÓSTICO BUCAL",
    "DENTÍSTICA",
    "ESTÉTICA BRANCA E VERMELHA",
    "ESTOMATOLOGIA",
    "ENDODONTIA",
    "GERIATRIA",
    "ODONTOPEDIATRIA",
    "ODONTO HOSPITALAR",
    "ORTODONTIA",
    "PACIENTES ESPECIAIS",
    "PERIODONTIA",
    "REABILITAÇÃO",
    "RADIOLOGIA",
  ]);
  const [selectedClinic, setSelectedClinic] = useState("");
  const [patientToWait, setPatientToWait] = useState<Patient | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const pageSize = 40;

  // Novos estados para geração de termos
  const [showModal, setShowModal] = useState(false);
  const [currentPatientId, setCurrentPatientId] = useState<string | null>(null);
  const [generatedTerms, setGeneratedTerms] = useState<GenerateTermsResponse>({
    consent_data_pdf: null,
    consent_explained_pdf: null,
    minor_age_pdf: null,
  });

  useEffect(() => {
    setPatients([]);
    setCurrentPage(1);
    setHasMore(true);
    fetchPatients(1, true);
  }, [searchQuery, statusFilter]);

  const fetchPatients = async (page: number, reset: boolean = false) => {
    try {
      const skip = (page - 1) * pageSize;
      const response = await axios.get("http://10.95.40.4:8000/api/pacientes", {
        params: {
          nome: searchQuery,
          matricula: searchQuery,
          cpf: searchQuery,
          status: statusFilter !== "Todos" ? statusFilter : undefined,
          skip: skip,
          limit: pageSize,
        },
      });

      const fetchedPatients: Patient[] = response.data;

      if (reset) {
        setPatients(fetchedPatients);
      } else {
        setPatients((prevPatients) => [...prevPatients, ...fetchedPatients]);
      }

      if (fetchedPatients.length < pageSize) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Erro ao buscar pacientes:", error);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handlePatientClick = async (id: string, clinic?: string) => {
    try {
      const response = await axios.get(
        `http://10.95.40.4:8000/api/pacientes/${id}`
      );
      const patientData = response.data;
      if (clinic) {
        patientData.clinica = clinic;
      }
      setSelectedPatient(patientData);
      setIsEditing(false);
    } catch (error) {
      console.error("Erro ao buscar detalhes do paciente:", error);
    }
  };

  const handleEditClick = () => {
    if (selectedPatient) {
      setEditedPatient({ ...selectedPatient });
      setIsEditing(true);
    }
  };

  const handleUpdatePatient = async () => {
    if (!editedPatient) return;

    try {
      const response = await axios.put(
        `http://10.95.40.4:8000/api/pacientes/${editedPatient.id}`,
        editedPatient
      );
      setSelectedPatient(response.data);
      setIsEditing(false);
      setPatients((prevPatients) =>
        prevPatients.map((p) =>
          p.id === editedPatient.id && p.clinica === editedPatient.clinica
            ? response.data
            : p
        )
      );
    } catch (error) {
      console.error("Erro ao atualizar paciente:", error);
    }
  };

  const handleDeletePatient = async () => {
    if (!selectedPatient) return;

    const confirmDelete = window.confirm(
      "Tem certeza de que deseja excluir este paciente?"
    );
    if (!confirmDelete) return;

    try {
      const response = await axios.delete(
        `http://10.95.40.4:8000/api/pacientes/${selectedPatient.id}`
      );
      if (response.status === 200) {
        setPatients((prevPatients) =>
          prevPatients.filter(
            (p) =>
              p.id !== selectedPatient.id || p.clinica !== selectedPatient.clinica
          )
        );
        setSelectedPatient(null);
        setIsEditing(false);
        alert("Paciente excluído com sucesso.");
      }
    } catch (error) {
      console.error("Erro ao excluir paciente:", error);
      alert("Ocorreu um erro ao excluir o paciente.");
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    if (!editedPatient) return;
    const { name, value } = e.target;

    if (name.includes(".")) {
      const [parentKey, childKey] = name.split(".");
      setEditedPatient({
        ...editedPatient,
        [parentKey]: {
          ...(editedPatient as any)[parentKey],
          [childKey]: value,
        },
      });
    } else {
      setEditedPatient({
        ...editedPatient,
        [name]: value,
      });
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedPatient(null);
  };

  const toggleAdvancedFilters = () => {
    setShowAdvancedFilters(!showAdvancedFilters);
  };

  const handleAddToWaitingList = (patient: Patient) => {
    setPatientToWait(patient);
    setIsWaitingListModalOpen(true);
  };

  const confirmAddToWaitingList = async () => {
    if (!patientToWait || !selectedClinic) {
      alert("Por favor, selecione uma clínica.");
      return;
    }

    try {
      await axios.post("http://10.95.40.4:8000/api/espera", {
        patientId: patientToWait.id,
        clinic: selectedClinic,
      });

      const newPatient: Patient = {
        ...patientToWait,
        status: "Na Lista de Espera",
        clinica: selectedClinic,
      };
      setPatients((prevPatients) =>
        prevPatients.map((p) => {
          if (p.id === patientToWait.id) {
            const newClinicas = p.clinicas ? [...p.clinicas] : [];
            if (!newClinicas.includes(selectedClinic)) {
              newClinicas.push(selectedClinic);
            }
            return {
              ...p,
              status: "Na Lista de Espera",
              clinicas: newClinicas,
            };
          }
          return p;
        })
      );

      setIsWaitingListModalOpen(false);
      setSelectedClinic("");
      setPatientToWait(null);
      alert("Paciente adicionado à lista de espera com sucesso!");
    } catch (error) {
      console.error("Erro ao adicionar à lista de espera:", error);
      alert("Ocorreu um erro ao adicionar à lista de espera.");
    }
  };

  const cancelAddToWaitingList = () => {
    setIsWaitingListModalOpen(false);
    setSelectedClinic("");
    setPatientToWait(null);
  };

  const loadMorePatients = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchPatients(nextPage);
  };

  const getCardClass = (status: string) => {
    switch (status) {
      case "ATIVO":
        return "bg-white border border-blue-500";
      case "FALECIDO":
        return "bg-red-100 border border-red-500";
      case "INATIVO":
        return "bg-gray-100 border border-gray-500";
      case "Na Lista de Espera":
        return "bg-yellow-100 border border-yellow-500";
      default:
        return "bg-white border border-blue-500";
    }
  };

  // Função para abrir o modal de geração de termos
  const handleGenerateTermsClick = (patientId: string) => {
    setCurrentPatientId(patientId);
    setShowModal(true);
  };

  // Função para lidar com a geração de termos
  const handleGenerateTerms = async (selectedTerms: string[]) => {
    if (!currentPatientId) return;

    try {
      const response = await fetch(
        `http://10.95.40.4:8000/api/generate_terms/${currentPatientId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ terms: selectedTerms }),
        }
      );

      const data: GenerateTermsResponse = await response.json();
      console.log("Resposta do Backend:", data);

      if (response.ok) {
        setGeneratedTerms(data);
        setShowModal(false);
        if (data.consent_data_pdf) {
          downloadPDF(
            `http://10.95.40.4:8000${data.consent_data_pdf}`,
            "TERMO_CONSENTIMENTO_TRATAMENTO_DE_DADOS.pdf"
          );
        }
        if (data.consent_explained_pdf) {
          downloadPDF(
            `http://10.95.40.4:8000${data.consent_explained_pdf}`,
            "TERMO_CONSENTIMENTO_LIVRE_E_ESCLARECIDO.pdf"
          );
        }
        if (data.minor_age_pdf) {
          downloadPDF(
            `http://10.95.40.4:8000${data.minor_age_pdf}`,
            "TERMO_DE_MENOR_DE_IDADE.pdf"
          );
        }
      } else {
        console.error("Erro ao gerar os termos:", data);
        alert(data.detail || "Erro ao gerar os termos.");
      }
    } catch (error: any) {
      console.error("Erro ao gerar os termos:", error);
      alert("Erro ao gerar os termos.");
    }
  };

  // Função para baixar PDFs
  const downloadPDF = (url: string, filename: string) => {
    saveAs(url, filename);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-6">
      <h1 className="text-5xl font-extrabold text-center text-blue-800 mb-12">
        Listagem de Pacientes
      </h1>

      <div className="max-w-7xl mx-auto mb-12">
        <div className="bg-white shadow-lg rounded-xl p-6">
          <div className="flex flex-col md:flex-row items-center md:space-x-6">
            <div className="relative flex-1 w-full mb-4 md:mb-0">
              <FiSearch
                className="absolute left-4 top-3.5 text-gray-400"
                size={24}
              />
              <input
                type="text"
                placeholder="Pesquisar por nome, matrícula ou CPF..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-14 pr-6 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
              />
            </div>
            <button
              onClick={toggleAdvancedFilters}
              className="flex items-center bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
            >
              <FiFilter className="mr-2" size={20} />
              Filtrar
              <FiChevronDown
                className={`ml-2 transform transition-transform ${
                  showAdvancedFilters ? "rotate-180" : ""
                }`}
                size={20}
              />
            </button>
          </div>

          <Transition
            show={showAdvancedFilters}
            enter="transition-opacity duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="mt-6 border-t border-gray-200 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Todos">Todos</option>
                    <option value="ATIVO">ATIVO</option>
                    <option value="FALECIDO">FALECIDO</option>
                    <option value="INATIVO">INATIVO</option>
                    <option value="Na Lista de Espera">Na Lista de Espera</option>
                  </select>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 gap-8">
        {patients.length === 0 ? (
          <p className="text-center text-gray-500">Nenhum paciente encontrado.</p>
        ) : (
          patients.map((patient, index) => (
            <div
              key={`${patient.id}-${index}`}
              className={`${getCardClass(
                patient.status
              )} rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-6`}
            >
              <div className="mb-4">
                <span className="text-lg font-bold">Matrícula: {patient.matricula}</span>
              </div>
              <div className="flex items-center mb-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center">
                  {patient.avatar ? (
                    <img
                      src={patient.avatar}
                      alt={patient.nome}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl text-blue-600 font-bold">
                      {patient.nome.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="ml-6">
                  <h3 className="text-2xl font-semibold text-gray-800">
                    {patient.nome}
                  </h3>
                  <p className="text-gray-500">{patient.profissao || "Nenhuma"}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <FiCalendar className="text-blue-600 mr-2" size={20} />
                  <span className="text-gray-700">
                    <strong>Nascimento:</strong> {new Date(patient.nascimento).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center">
                  <FiCreditCard className="text-blue-600 mr-2" size={20} />
                  <span className="text-gray-700">
                    <strong>CPF:</strong> {patient.cpf}
                  </span>
                </div>
                <div className="flex items-center">
                  <FiPhone className="text-blue-600 mr-2" size={20} />
                  <span className="text-gray-700">
                    <strong>Tel. Residencial:</strong> {patient.telResidencial || "Nenhum"}
                  </span>
                </div>
                <div className="flex items-center">
                  <FiPhone className="text-blue-600 mr-2" size={20} />
                  <span className="text-gray-700">
                    <strong>Celular:</strong> {patient.celular || "Nenhum"}
                  </span>
                </div>
                <div className="flex items-center">
                  <FiBriefcase className="text-blue-600 mr-2" size={20} />
                  <span className="text-gray-700">
                    <strong>Profissão:</strong> {patient.profissao || "Nenhuma"}
                  </span>
                </div>
                <div className="flex items-center">
                  <FiUser className="text-blue-600 mr-2" size={20} />
                  <span className="text-gray-700">
                    <strong>Status:</strong> {patient.status}
                  </span>
                </div>
                <div className="flex items-center">
                  <FiFileText className="text-blue-600 mr-2" size={20} />
                  <span className="text-gray-700">
                    <strong>Observações:</strong>{" "}
                    {patient.observacoes || "Nenhuma"}
                  </span>
                </div>
                {patient.status !== "ATIVO" && patient.clinicas && patient.clinicas.length > 0 && (
                  <div className="flex items-center col-span-1 md:col-span-2 mt-2">
                    <FiHome className="text-blue-600 mr-2" size={20} />
                    <span className="text-gray-700">
                      <strong>Clínicas:</strong> {patient.clinicas.join(", ")}
                    </span>
                  </div>
                )}
                {patient.hasCompanion && (
                  <div className="col-span-1 md:col-span-2 mt-4 bg-gray-100 p-4 rounded-lg">
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">
                      Dados do Acompanhante
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center">
                        <FiUser className="text-blue-600 mr-2" size={20} />
                        <span className="text-gray-700">
                          <strong>Nome:</strong> {patient.companionName || "Nenhum"}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <FiCreditCard className="text-blue-600 mr-2" size={20} />
                        <span className="text-gray-700">
                          <strong>CPF:</strong> {patient.companionCPF || "Nenhum"}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <FiFileText className="text-blue-600 mr-2" size={20} />
                        <span className="text-gray-700">
                          <strong>RG:</strong> {patient.companionRG || "Nenhum"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-4">
                <h4 className="text-lg font-semibold text-gray-800 mb-2">
                  Endereço Residencial
                </h4>
                <div className="flex items-center">
                  <FiHome className="text-blue-600 mr-2" size={20} />
                  <span className="text-gray-700">
                    {patient.residencial.endereco}, Nº {patient.residencial.numero},{" "}
                    {patient.residencial.complemento || "Sem complemento"}, {patient.residencial.bairro}, {patient.residencial.cidade} - {patient.residencial.uf}, CEP: {patient.residencial.cep || "Nenhum"}
                  </span>
                </div>
              </div>
              {patient.comercial &&
                patient.comercial.endereco &&
                patient.comercial.endereco !== "" && (
                  <div className="mt-4">
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">
                      Endereço Comercial
                    </h4>
                    <div className="flex items-center">
                      <FiMapPin className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        {patient.comercial.endereco}, Nº {patient.comercial.numero},{" "}
                        {patient.comercial.complemento || "Sem complemento"}, {patient.comercial.bairro}, {patient.comercial.cidade} - {patient.comercial.uf}, CEP: {patient.comercial.cep || "Nenhum"}
                      </span>
                    </div>
                  </div>
                )}
              <div className="mt-6 flex justify-end space-x-4">
                <button
                  onClick={() => handlePatientClick(patient.id)}
                  className="flex items-center text-blue-600 hover:text-blue-800"
                >
                  <FiEye className="mr-2" size={20} /> Detalhes
                </button>
                <button
                  onClick={() => handleAddToWaitingList(patient)}
                  className={`flex items-center ${
                    patient.status !== "Na Lista de Espera"
                      ? "text-yellow-600 hover:text-yellow-800"
                      : "text-green-600 hover:text-green-800"
                  }`}
                >
                  <FiUser className="mr-2" size={20} />{" "}
                  {patient.status !== "Na Lista de Espera"
                    ? "Lista de Espera"
                    : "Nova Lista de Espera"}
                </button>
                <button
                  onClick={() => handleGenerateTermsClick(patient.id)}
                  className="flex items-center text-indigo-600 hover:text-indigo-800"
                >
                  <FiFileText className="mr-2" size={20} /> Gerar Termo
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {hasMore && patients.length > 0 && (
        <div className="max-w-7xl mx-auto mt-8 flex justify-center">
          <button
            onClick={loadMorePatients}
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
          >
            Exibir mais
          </button>
        </div>
      )}

      {selectedPatient && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
          onClick={() => {
            setSelectedPatient(null);
            setIsEditing(false);
          }}
        >
          <div
            className="bg-white p-8 rounded-lg shadow-xl z-50 max-w-2xl w-full relative overflow-y-auto max-h-screen"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-800"
              onClick={() => {
                setSelectedPatient(null);
                setIsEditing(false);
              }}
            >
              <FiX size={24} />
            </button>
            <h2 className="text-3xl font-bold text-blue-700 mb-6">
              {isEditing ? "Editar Paciente" : "Detalhes do Paciente"}
            </h2>
            <div className="space-y-6">
              {isEditing ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700">Nome</label>
                      <input
                        type="text"
                        name="nome"
                        value={editedPatient?.nome || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">CPF</label>
                      <input
                        type="text"
                        name="cpf"
                        value={editedPatient?.cpf || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Tel. Residencial</label>
                      <input
                        type="text"
                        name="telResidencial"
                        value={editedPatient?.telResidencial || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Celular</label>
                      <input
                        type="text"
                        name="celular"
                        value={editedPatient?.celular || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Observações</label>
                      <textarea
                        name="observacoes"
                        value={editedPatient?.observacoes || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Matrícula</label>
                      <input
                        type="text"
                        name="matricula"
                        value={editedPatient?.matricula || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">
                        Última Matrícula
                      </label>
                      <input
                        type="text"
                        name="ultimaMatricula"
                        value={editedPatient?.ultimaMatricula || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Estado Civil</label>
                      <input
                        type="text"
                        name="estadoCivil"
                        value={editedPatient?.estadoCivil || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">RG</label>
                      <input
                        type="text"
                        name="rg"
                        value={editedPatient?.rg || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Nacionalidade</label>
                      <input
                        type="text"
                        name="nacionalidade"
                        value={editedPatient?.nacionalidade || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Sexo</label>
                      <input
                        type="text"
                        name="sexo"
                        value={editedPatient?.sexo || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={editedPatient?.email || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Operadora</label>
                      <input
                        type="text"
                        name="operadora"
                        value={editedPatient?.operadora || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Observação</label>
                      <textarea
                        name="observacao"
                        value={editedPatient?.observacao || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">
                        Data de Nascimento
                      </label>
                      <input
                        type="date"
                        name="nascimento"
                        value={editedPatient?.nascimento.split("T")[0] || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700">Status</label>
                      <select
                        name="status"
                        value={editedPatient?.status || ""}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Selecione um status</option>
                        <option value="ATIVO">ATIVO</option>
                        <option value="FALECIDO">FALECIDO</option>
                        <option value="INATIVO">INATIVO</option>
                        <option value="Na Lista de Espera">Na Lista de Espera</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">
                      Endereço Residencial
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-700">Endereço</label>
                        <input
                          type="text"
                          name="residencial.endereco"
                          value={editedPatient?.residencial.endereco || ""}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700">Número</label>
                        <input
                          type="text"
                          name="residencial.numero"
                          value={editedPatient?.residencial.numero || ""}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700">
                          Complemento
                        </label>
                        <input
                          type="text"
                          name="residencial.complemento"
                          value={editedPatient?.residencial.complemento || ""}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700">Bairro</label>
                        <input
                          type="text"
                          name="residencial.bairro"
                          value={editedPatient?.residencial.bairro || ""}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700">Cidade</label>
                        <input
                          type="text"
                          name="residencial.cidade"
                          value={editedPatient?.residencial.cidade || ""}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700">UF</label>
                        <input
                          type="text"
                          name="residencial.uf"
                          value={editedPatient?.residencial.uf || ""}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700">CEP</label>
                        <input
                          type="text"
                          name="residencial.cep"
                          value={editedPatient?.residencial.cep || ""}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                        />
                      </div>
                    </div>
                  </div>
                  {editedPatient.hasCompanion && (
                    <div className="mt-6">
                      <h4 className="text-lg font-semibold text-gray-800 mb-2">
                        Dados do Acompanhante
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-700">Nome do Acompanhante</label>
                          <input
                            type="text"
                            name="companionName"
                            value={editedPatient?.companionName || ""}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700">CPF do Acompanhante</label>
                          <input
                            type="text"
                            name="companionCPF"
                            value={editedPatient?.companionCPF || ""}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700">RG do Acompanhante</label>
                          <input
                            type="text"
                            name="companionRG"
                            value={editedPatient?.companionRG || ""}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">
                      Endereço Residencial
                    </h4>
                    <div className="flex items-center">
                      <FiHome className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        {editedPatient?.residencial.endereco}, Nº {editedPatient?.residencial.numero},{" "}
                        {editedPatient?.residencial.complemento || "Sem complemento"}, {editedPatient?.residencial.bairro}, {editedPatient?.residencial.cidade} - {editedPatient?.residencial.uf}, CEP: {editedPatient?.residencial.cep || "Nenhum"}
                      </span>
                    </div>
                  </div>
                  {editedPatient?.comercial &&
                    editedPatient.comercial.endereco &&
                    editedPatient.comercial.endereco !== "" && (
                      <div className="mt-4">
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">
                          Endereço Comercial
                        </h4>
                        <div className="flex items-center">
                          <FiMapPin className="text-blue-600 mr-2" size={20} />
                          <span className="text-gray-700">
                            {editedPatient.comercial.endereco}, Nº {editedPatient.comercial.numero},{" "}
                            {editedPatient.comercial.complemento || "Sem complemento"}, {editedPatient.comercial.bairro}, {editedPatient.comercial.cidade} - {editedPatient.comercial.uf}, CEP: {editedPatient.comercial.cep || "Nenhum"}
                          </span>
                        </div>
                      </div>
                    )}
                  <div className="flex justify-end space-x-4 mt-6">
                    <button
                      onClick={handleUpdatePatient}
                      className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                    >
                      Salvar
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700"
                    >
                      Cancelar
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center mb-4">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center">
                      {selectedPatient.avatar ? (
                        <img
                          src={selectedPatient.avatar}
                          alt={selectedPatient.nome}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-3xl text-blue-600 font-bold">
                          {selectedPatient.nome.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="ml-6">
                      <h3 className="text-3xl font-semibold text-gray-800">
                        {selectedPatient.nome}
                      </h3>
                      <p className="text-gray-500">
                        {selectedPatient.profissao}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <FiCalendar className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Nascimento:</strong> {new Date(selectedPatient.nascimento).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiCreditCard className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>CPF:</strong> {selectedPatient.cpf}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Tel. Residencial:</strong> {selectedPatient.telResidencial || "Nenhum"}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Celular:</strong> {selectedPatient.celular || "Nenhum"}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiBriefcase className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Profissão:</strong> {selectedPatient.profissao}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiUser className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Status:</strong> {selectedPatient.status}
                      </span>
                    </div>
                    {selectedPatient.hasCompanion && (
                      <div className="col-span-1 md:col-span-2 mt-4 bg-gray-100 p-4 rounded-lg">
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">
                          Dados do Acompanhante
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center">
                            <FiUser className="text-blue-600 mr-2" size={20} />
                            <span className="text-gray-700">
                              <strong>Nome:</strong> {selectedPatient.companionName || "Nenhum"}
                            </span>
                          </div>
                          <div className="flex items-center">
                            <FiCreditCard className="text-blue-600 mr-2" size={20} />
                            <span className="text-gray-700">
                              <strong>CPF:</strong> {selectedPatient.companionCPF || "Nenhum"}
                            </span>
                          </div>
                          <div className="flex items-center">
                            <FiFileText className="text-blue-600 mr-2" size={20} />
                            <span className="text-gray-700">
                              <strong>RG:</strong> {selectedPatient.companionRG || "Nenhum"}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center">
                      <FiFileText className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Observações:</strong>{" "}
                        {selectedPatient.observacoes || "Nenhuma"}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiCreditCard className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Matrícula:</strong> {selectedPatient.matricula}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiCreditCard className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Última Matrícula:</strong> {selectedPatient.ultimaMatricula}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiUser className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Estado Civil:</strong> {selectedPatient.estadoCivil}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiCreditCard className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>RG:</strong> {selectedPatient.rg}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiUser className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Nacionalidade:</strong> {selectedPatient.nacionalidade}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiUser className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Sexo:</strong> {selectedPatient.sexo}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiBriefcase className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Email:</strong> {selectedPatient.email}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Operadora:</strong> {selectedPatient.operadora}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiFileText className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Observação:</strong>{" "}
                        {selectedPatient.observacao || "Nenhuma"}
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">
                      Endereço Residencial
                    </h4>
                    <div className="flex items-center">
                      <FiHome className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        {selectedPatient.residencial.endereco}, Nº {selectedPatient.residencial.numero},{" "}
                        {selectedPatient.residencial.complemento || "Sem complemento"}, {selectedPatient.residencial.bairro}, {selectedPatient.residencial.cidade} - {selectedPatient.residencial.uf}, CEP: {selectedPatient.residencial.cep}
                      </span>
                    </div>
                  </div>
                  {selectedPatient.comercial &&
                    selectedPatient.comercial.endereco &&
                    selectedPatient.comercial.endereco !== "" && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">
                          Endereço Comercial
                        </h4>
                        <div className="flex items-center">
                          <FiMapPin className="text-blue-600 mr-2" size={20} />
                          <span className="text-gray-700">
                            {selectedPatient.comercial.endereco}, Nº {selectedPatient.comercial.numero},{" "}
                            {selectedPatient.comercial.complemento || "Sem complemento"}, {selectedPatient.comercial.bairro}, {selectedPatient.comercial.cidade} - {selectedPatient.comercial.uf}, CEP: {selectedPatient.comercial.cep}
                          </span>
                        </div>
                      </div>
                    )}
                  <div className="flex justify-end space-x-4 mt-6">
                    <button
                      onClick={handleEditClick}
                      className="flex items-center bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                    >
                      <FiEdit2 className="mr-2" />
                      Editar
                    </button>
                    <button
                      onClick={handleDeletePatient}
                      className="flex items-center bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700"
                    >
                      <FiX className="mr-2" />
                      Excluir Paciente
                    </button>
                    <button
                      onClick={() => {
                        setSelectedPatient(null);
                        setIsEditing(false);
                      }}
                      className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700"
                    >
                      Fechar
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {isWaitingListModalOpen && patientToWait && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
          onClick={cancelAddToWaitingList}
        >
          <div
            className="bg-white p-8 rounded-lg shadow-xl z-50 max-w-md w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-800"
              onClick={cancelAddToWaitingList}
            >
              <FiX size={24} />
            </button>
            <h2 className="text-2xl font-bold text-yellow-700 mb-6">
              Adicionar à Lista de Espera
            </h2>
            <p className="mb-4">
              Selecione a clínica para a qual deseja encaminhar o paciente{" "}
              <strong>{patientToWait.nome}</strong>.
            </p>
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">
                Clínica
              </label>
              <select
                value={selectedClinic}
                onChange={(e) => setSelectedClinic(e.target.value)}
                className="block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option value="">Selecione uma clínica</option>
                {clinicOptions.map((clinic, index) => (
                  <option key={index} value={clinic}>
                    {clinic}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end space-x-4">
              <button
                onClick={confirmAddToWaitingList}
                className="bg-yellow-600 text-white px-6 py-2 rounded-md hover:bg-yellow-700"
              >
                Confirmar
              </button>
              <button
                onClick={cancelAddToWaitingList}
                className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para Gerar Termos */}
      {showModal && (
        <Modal
          onClose={() => setShowModal(false)}
          onConfirm={handleGenerateTerms}
        />
      )}
    </div>
  );
};

export default ListagemPage;
