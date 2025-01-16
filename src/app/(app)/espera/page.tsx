// espera/page.tsx

"use client";

import React, { useEffect, useState, useCallback } from "react";
import axios, { AxiosInstance } from "axios";
import {
  FiSearch,
  FiEye,
  FiX,
  FiCalendar,
  FiBriefcase,
  FiFileText,
  FiList,
  FiMail,
  FiPhone,
  FiUser,
  FiSmartphone,
  FiHome,
} from "react-icons/fi";
import debounce from "lodash.debounce";

const api: AxiosInstance = axios.create({
  baseURL: "http://10.95.40.75:8000",
  timeout: 5000,
});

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

const EsperaPage = () => {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<string | null>(null);
  const [waitingPatients, setWaitingPatients] = useState<WaitingPatient[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<WaitingPatient | null>(null);
  const [isLoadingClinics, setIsLoadingClinics] = useState(false);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchClinics = useCallback(async () => {
    setIsLoadingClinics(true);
    setError(null);
    try {
      const response = await api.get<Clinic[]>("/api/clinicas");
      setClinics(response.data);
    } catch (err: any) {
      console.error("Erro ao buscar clínicas:", err);
      if (err.response) {
        setError(`Erro: ${err.response.status} - ${err.response.data.detail || 'Erro no servidor.'}`);
      } else if (err.request) {
        setError("Erro de rede. Por favor, verifique sua conexão.");
      } else {
        setError("Ocorreu um erro inesperado.");
      }
    } finally {
      setIsLoadingClinics(false);
    }
  }, []);

  const fetchWaitingPatients = useCallback(
    debounce(async (clinic: string, query: string) => {
      setIsLoadingPatients(true);
      setError(null);
      try {
        const params: any = {
          clinic,
          nome: query || undefined,
        };
        const response = await api.get<WaitingPatient[]>("/api/espera", { params });
        setWaitingPatients(response.data);
      } catch (err: any) {
        console.error("Erro ao buscar pacientes na lista de espera:", err);
        if (err.response) {
          setError(`Erro: ${err.response.status} - ${err.response.data.detail || 'Erro no servidor.'}`);
        } else if (err.request) {
          setError("Erro de rede. Por favor, verifique sua conexão.");
        } else {
          setError("Ocorreu um erro inesperado.");
        }
      } finally {
        setIsLoadingPatients(false);
      }
    }, 500),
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
    return () => {
      fetchWaitingPatients.cancel();
    };
  }, [selectedClinic, searchQuery, fetchWaitingPatients]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleClinicSelect = (clinic: string) => {
    setSelectedClinic(clinic);
    setSearchQuery("");
  };

  const handleViewDetails = (patient: WaitingPatient) => {
    setSelectedPatient(patient);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setSelectedPatient(null);
    setShowDetailsModal(false);
  };

  const handleDeletePatient = async (patientId: string) => {
    try {
      await api.delete(`/api/espera/${patientId}`);
      setWaitingPatients(prevPatients => prevPatients.filter(patient => patient.id !== patientId));
    } catch (err: any) {
      console.error("Erro ao excluir paciente da lista de espera:", err);
      if (err.response) {
        setError(`Erro: ${err.response.status} - ${err.response.data.detail || 'Erro no servidor.'}`);
      } else if (err.request) {
        setError("Erro de rede. Por favor, verifique sua conexão.");
      } else {
        setError("Ocorreu um erro inesperado.");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-blue-800 text-white py-6 shadow-md">
        <h1 className="text-3xl font-bold text-center">Lista de Espera de Pacientes</h1>
      </header>
      <div className="flex flex-1">
        <aside className="w-full md:w-1/4 lg:w-1/5 bg-white shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <FiList className="mr-2 text-blue-600" size={24} /> Escolha uma Clínica
          </h2>
          {isLoadingClinics ? (
            <p className="text-center text-gray-500">Carregando clínicas...</p>
          ) : clinics.length === 0 ? (
            <p className="text-center text-gray-500">Nenhuma clínica disponível.</p>
          ) : (
            <div className="flex flex-col space-y-2">
              {clinics.map((clinic) => (
                <button
                  key={clinic.clinic}
                  onClick={() => handleClinicSelect(clinic.clinic)}
                  className={`flex items-center justify-between px-4 py-2 rounded-lg transition 
                    ${
                      selectedClinic === clinic.clinic
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-gray-100 text-gray-800 border-gray-300 hover:bg-blue-50"
                    }`}
                >
                  <span>{`${clinic.clinic} (${clinic.patientCount})`}</span>
                  {selectedClinic === clinic.clinic && <FiX />}
                </button>
              ))}
            </div>
          )}
        </aside>
        <main className="flex-1 p-6 bg-gray-50">
          {error && (
            <div className="max-w-7xl mx-auto mb-6">
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative flex items-center justify-between" role="alert">
                <span className="block sm:inline">{error}</span>
                <button onClick={() => setError(null)}>
                  <FiX className="fill-current h-6 w-6 text-red-500" />
                </button>
              </div>
            </div>
          )}
          {selectedClinic && (
            <div className="max-w-7xl mx-auto mb-6">
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder={`Pesquisar por nome na ${selectedClinic}...`}
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
                />
              </div>
            </div>
          )}
          {selectedClinic && (
            <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoadingPatients ? (
                <p className="text-center text-gray-500">Carregando pacientes...</p>
              ) : waitingPatients.length === 0 ? (
                <p className="text-center text-gray-500">Nenhum paciente na lista de espera desta clínica.</p>
              ) : (
                waitingPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center mb-4">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center">
                          <span className="text-2xl text-blue-600 font-bold">
                            {patient.userData?.nome?.charAt(0).toUpperCase() || 'N/A'}
                          </span>
                        </div>
                        <div className="ml-4">
                          <h3 className="text-xl font-semibold text-gray-800">
                            {patient.userData?.nome || 'N/A'}
                          </h3>
                          <p className="text-gray-500">{patient.userData?.profissao || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <FiUser className="text-blue-600 mr-2" size={20} />
                          <span className="text-gray-700">
                            <strong>Matrícula:</strong> {patient.userData?.matricula || 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <FiCalendar className="text-blue-600 mr-2" size={20} />
                          <span className="text-gray-700">
                            <strong>CPF:</strong> {patient.userData?.cpf || 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <FiBriefcase className="text-blue-600 mr-2" size={20} />
                          <span className="text-gray-700">
                            <strong>Clínica:</strong> {patient.clinic}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <FiCalendar className="text-blue-600 mr-2" size={20} />
                          <span className="text-gray-700">
                            <strong>Data Adicionado:</strong>{" "}
                            {new Date(patient.dateAdded).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-end space-x-4">
                      <button
                        onClick={() => handleViewDetails(patient)}
                        className="flex items-center text-blue-600 hover:text-blue-800"
                      >
                        <FiEye className="mr-2" size={20} /> Detalhes
                      </button>
                      <button
                        onClick={() => handleDeletePatient(patient.id)}
                        className="flex items-center text-red-600 hover:text-red-800"
                      >
                        <FiX className="mr-2" size={20} /> Excluir da Lista de Espera
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
          {selectedPatient && showDetailsModal && (
            <div
              className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
              onClick={handleCloseModal}
            >
              <div
                className="bg-white p-8 rounded-lg shadow-xl z-50 max-w-2xl w-full relative overflow-y-auto max-h-screen"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="absolute top-4 right-4 text-gray-600 hover:text-gray-800"
                  onClick={handleCloseModal}
                >
                  <FiX size={24} />
                </button>
                <h2 className="text-3xl font-bold text-blue-700 mb-6">
                  Detalhes do Paciente
                </h2>
                <div className="space-y-6">
                  <div className="flex items-center mb-4">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center">
                      <span className="text-3xl text-blue-600 font-bold">
                        {selectedPatient.userData?.nome?.charAt(0).toUpperCase() || 'N/A'}
                      </span>
                    </div>
                    <div className="ml-6">
                      <h3 className="text-3xl font-semibold text-gray-800">
                        {selectedPatient.userData?.nome || 'N/A'}
                      </h3>
                      <p className="text-gray-500">
                        {selectedPatient.userData?.profissao || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <FiUser className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Matrícula:</strong> {selectedPatient.userData?.matricula || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiCalendar className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>CPF:</strong> {selectedPatient.userData?.cpf || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiBriefcase className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Clínica:</strong> {selectedPatient.clinic}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiCalendar className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Data Adicionado:</strong>{" "}
                        {new Date(selectedPatient.dateAdded).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiMail className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Email:</strong> {selectedPatient.userData?.email || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Telefone Residencial:</strong>{" "}
                        {selectedPatient.userData?.telResidencial || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiSmartphone className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Celular:</strong> {selectedPatient.userData?.celular || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="text-blue-600 mr-2" size={20} />
                      <span className="text-gray-700">
                        <strong>Operadora:</strong> {selectedPatient.userData?.operadora || 'N/A'}
                      </span>
                    </div>
                    {selectedPatient.userData?.residencial && (
                      <div className="flex items-start">
                        <FiHome className="text-blue-600 mr-2" size={20} />
                        <span className="text-gray-700">
                          <strong>Endereço Residencial:</strong>{" "}
                          {selectedPatient.userData?.residencial?.endereco || "N/A"},{" "}
                          {selectedPatient.userData?.residencial?.numero || "N/A"},{" "}
                          {selectedPatient.userData?.residencial?.bairro || "N/A"},{" "}
                          {selectedPatient.userData?.residencial?.cidade || "N/A"} -{" "}
                          {selectedPatient.userData?.residencial?.uf || "N/A"},{" "}
                          {selectedPatient.userData?.residencial?.cep || "N/A"}
                        </span>
                      </div>
                    )}
                    {selectedPatient.userData?.comercial && (
                      <div className="flex items-start">
                        <FiHome className="text-blue-600 mr-2" size={20} />
                        <span className="text-gray-700">
                          <strong>Endereço Comercial:</strong>{" "}
                          {selectedPatient.userData?.comercial?.endereco || "N/A"},{" "}
                          {selectedPatient.userData?.comercial?.numero || "N/A"},{" "}
                          {selectedPatient.userData?.comercial?.bairro || "N/A"},{" "}
                          {selectedPatient.userData?.comercial?.cidade || "N/A"} -{" "}
                          {selectedPatient.userData?.comercial?.uf || "N/A"},{" "}
                          {selectedPatient.userData?.comercial?.cep || "N/A"}
                        </span>
                      </div>
                    )}
                    {selectedPatient.observacoes && (
                      <div className="col-span-2 flex items-start">
                        <FiFileText className="text-blue-600 mr-2 mt-1" size={20} />
                        <span className="text-gray-700">
                          <strong>Observações:</strong> {selectedPatient.observacoes}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end space-x-4 mt-6">
                    <button
                      onClick={handleCloseModal}
                      className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default EsperaPage;
