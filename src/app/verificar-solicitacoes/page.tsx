// src/app/verificar-solicitacoes/page.tsx

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios, { AxiosInstance } from 'axios';
import {
  MagnifyingGlassIcon,
  LinkIcon,
  InformationCircleIcon,
  XMarkIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  UserIcon,
  CalendarIcon,
  ClockIcon,
  ClipboardDocumentListIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';

const api: AxiosInstance = axios.create({
  baseURL: 'http://10.95.40.69:8000/api',
  timeout: 5000,
});

interface Solicitation {
  id: string;
  rowIndex: number;
  alunoNome: string;
  periodo: string;
  disciplina: string;
  dataSolicitada: string;
  horarioSolicitado: string;
  observacoes: string;
  markedAsVinculated: string;
}

interface WaitingPatient {
  id: string;
  patientId: string;
  clinic: string;
  dateAdded: string;
  observacoes?: string;
  situacao?: string;
  userData: {
    status: string;
    dataCadastro: string;
    observacoes: string;
    nascimento: string;
    idade: number;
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
    residencial: any;
    comercial?: any;
  };
}

export default function VerificarSolicitacoes() {
  const [solicitacoes, setSolicitacoes] = useState<Solicitation[]>([]);
  const [disciplinas, setDisciplinas] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDisciplina, setSelectedDisciplina] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [showConfirmBox, setShowConfirmBox] = useState(false);
  const [showDetailsBox, setShowDetailsBox] = useState(false);
  const [filteredPacientes, setFilteredPacientes] = useState<WaitingPatient[]>([]);
  const [selectedSolicitacao, setSelectedSolicitacao] = useState<Solicitation | null>(null);
  const [selectedPaciente, setSelectedPaciente] = useState<WaitingPatient | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchSolicitacoes = async () => {
      try {
        const response = await fetch('/api/googleSheets?tab=SOLICITACAO_QRCODE');
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erro ao buscar solicitações');
        }
        const result: string[][] = await response.json();

        const mappedData = result.map((solicitacao, index) => ({
          id: solicitacao[0],
          rowIndex: index + 3,
          alunoNome: solicitacao[4],
          periodo: solicitacao[3],
          disciplina: solicitacao[7],
          dataSolicitada: solicitacao[8],
          horarioSolicitado: solicitacao[9],
          observacoes: solicitacao[10],
          markedAsVinculated: solicitacao[12] || '',
        }));

        const transformed = mappedData.filter(
          (solicitacao) =>
            solicitacao.id &&
            solicitacao.alunoNome &&
            solicitacao.disciplina &&
            solicitacao.markedAsVinculated !== 'SIM'
        );

        setSolicitacoes(transformed);

        const uniqueDisciplinas = Array.from(new Set(transformed.map((sol) => sol.disciplina)));
        setDisciplinas(uniqueDisciplinas);
      } catch (error: any) {
        setError(error.message || 'Erro ao buscar solicitações.');
      }
    };

    fetchSolicitacoes();
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const filteredSolicitacoes = solicitacoes.filter(
    (solicitacao) =>
      (selectedDisciplina ? solicitacao.disciplina === selectedDisciplina : true) &&
      (solicitacao.alunoNome.toLowerCase().includes(searchQuery.toLowerCase()) ||
        solicitacao.periodo.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleVincular = async (solicitacao: Solicitation) => {
    setSelectedSolicitacao(solicitacao);

    try {
      const response = await api.get<WaitingPatient[]>('/espera', {
        params: {
          clinic: solicitacao.disciplina,
        },
      });

      const pacientesDisponiveis = response.data.filter(
        (paciente) =>
          paciente.userData.status !== 'Vinculado' && paciente.situacao !== 'vinculado'
      );

      setFilteredPacientes(pacientesDisponiveis);
      setShowModal(true);
    } catch (error: any) {
      setError(error.message || 'Erro ao buscar pacientes.');
    }
  };

  const handleSelectPaciente = (paciente: WaitingPatient) => {
    setSelectedPaciente(paciente);
    setShowModal(false);
    setShowConfirmBox(true);
  };

  const confirmVinculo = async () => {
    if (selectedPaciente && selectedSolicitacao) {
      try {
        const markResponse = await fetch('/api/googleSheets', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            tab: 'SOLICITACAO_QRCODE',
            rowIndex: selectedSolicitacao.rowIndex,
            markedAsVinculated: 'SIM',
          }),
        });

        if (!markResponse.ok) {
          const errorData = await markResponse.json();
          throw new Error(errorData.error || 'Falha ao marcar solicitação como vinculada');
        }

        setSolicitacoes((prevSolicitacoes) =>
          prevSolicitacoes.filter((sol) => sol.id !== selectedSolicitacao.id)
        );

        let dataSolicitada = selectedSolicitacao.dataSolicitada;
        if (dataSolicitada.includes('/')) {
          const parts = dataSolicitada.split('/');
          if (parts.length === 2) {
            const dia = parts[0];
            const mes = parts[1];
            const ano = new Date().getFullYear().toString();
            dataSolicitada = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
          } else if (parts.length === 3) {
            const dia = parts[0];
            const mes = parts[1];
            const ano = parts[2];
            dataSolicitada = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
          }
        } else if (dataSolicitada.includes('-')) {
        } else {
          throw new Error('Formato de dataSolicitada inválido');
        }

        const vinculoData = {
          alunoNome: selectedSolicitacao.alunoNome,
          pacienteNome: selectedPaciente.userData.nome,
          dataSolicitada: dataSolicitada,
          periodo: selectedSolicitacao.periodo,
          disciplina: selectedSolicitacao.disciplina,
          horarioSolicitado: selectedSolicitacao.horarioSolicitado,
          presenceStatus: 'Não Validado',
          check: '',
        };

        const vinculoResponse = await fetch('/api/googleSheets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            tab: 'VINCULOS',
            data: vinculoData,
          }),
        });

        if (!vinculoResponse.ok) {
          const errorData = await vinculoResponse.json();
          throw new Error(errorData.error || 'Falha ao adicionar vinculo ao Google Sheets');
        }

        const updatePatientResponse = await api.put(`/espera/${selectedPaciente.id}`, {
          situacao: 'vinculado',
        });

        if (updatePatientResponse.status !== 200) {
          throw new Error('Falha ao atualizar status do paciente');
        }

        router.push('/vinculos-ativos');
      } catch (error: any) {
        setError(error.message || 'Erro ao vincular paciente.');
      }
    }
    setShowConfirmBox(false);
  };

  const showDetails = (solicitacao: Solicitation) => {
    setSelectedSolicitacao(solicitacao);
    setShowDetailsBox(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="py-6 shadow-md">
        <div className="max-w-full mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold text-gray-800">Verificar Solicitações</h1>
        </div>
      </header>

      <main className="flex-1 mx-auto px-4 py-8 w-full flex flex-col lg:flex-row">
        <aside className="w-full lg:w-1/5 mb-8 lg:mb-0 lg:mr-8">
          <div className="bg-white rounded-lg shadow-md p-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">Disciplinas</h2>
            <ul>
              <li
                className={`cursor-pointer px-4 py-2 rounded-lg mb-2 text-center ${
                  selectedDisciplina === ''
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-800 hover:bg-indigo-500 hover:text-white'
                }`}
                onClick={() => setSelectedDisciplina('')}
              >
                Todas
              </li>
              {disciplinas.map((disciplina, index) => (
                <li
                  key={index}
                  className={`cursor-pointer px-4 py-2 rounded-lg mb-2 text-center ${
                    selectedDisciplina === disciplina
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-indigo-500 hover:text-white'
                  }`}
                  onClick={() => setSelectedDisciplina(disciplina)}
                >
                  {disciplina}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="w-full lg:w-4/5">
          {error && (
            <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg flex justify-between items-center">
              <span>{error}</span>
              <button onClick={() => setError(null)}>
                <XMarkIcon className="h-6 w-6 text-red-500" />
              </button>
            </div>
          )}

          <div className="relative mb-8">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Buscar por nome do aluno ou período..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400" />
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg shadow-md overflow-hidden">
              <thead className="bg-indigo-600 text-white">
                <tr>
                  <th className="py-3 px-6 text-left">Aluno</th>
                  <th className="py-3 px-6 text-left">Período</th>
                  <th className="py-3 px-6 text-left">Disciplina</th>
                  <th className="py-3 px-6 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredSolicitacoes.length > 0 ? (
                  filteredSolicitacoes.map((solicitacao, index) => (
                    <tr key={index} className="border-b hover:bg-gray-100 transition">
                      <td className="py-4 px-6">{solicitacao.alunoNome}</td>
                      <td className="py-4 px-6">{solicitacao.periodo}</td>
                      <td className="py-4 px-6">{solicitacao.disciplina}</td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex flex-col sm:flex-row sm:justify-center sm:space-x-4 space-y-4 sm:space-y-0">
                          <button
                            className="flex items-center justify-center py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md w-full sm:w-auto"
                            onClick={() => handleVincular(solicitacao)}
                          >
                            <LinkIcon className="h-5 w-5 mr-2" />
                            Vincular
                          </button>
                          <button
                            className="flex items-center justify-center py-2 px-4 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors shadow-md w-full sm:w-auto"
                            onClick={() => showDetails(solicitacao)}
                          >
                            <InformationCircleIcon className="h-5 w-5 mr-2" />
                            Detalhes
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-4 px-6 text-center" colSpan={4}>
                      Nenhuma solicitação encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {showModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white w-full max-w-4xl rounded-3xl shadow-lg p-8 relative">
                <button
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowModal(false)}
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
                <h3 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                  Pacientes Disponíveis
                </h3>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {filteredPacientes.length > 0 ? (
                    filteredPacientes.map((paciente) => (
                      <div
                        key={paciente.id}
                        className="p-4 bg-gray-50 rounded-lg flex justify-between items-start cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => handleSelectPaciente(paciente)}
                      >
                        <div>
                          <p className="text-lg font-semibold text-gray-800">
                            {paciente.userData.nome}
                          </p>
                          <p className="text-sm text-gray-500">
                            <strong>CPF:</strong> {paciente.userData.cpf}
                          </p>
                          <p className="text-sm text-gray-500">
                            <strong>Matrícula:</strong> {paciente.userData.matricula}
                          </p>
                          <p className="text-sm text-gray-500">
                            <strong>Clínica:</strong> {paciente.clinic}
                          </p>
                          <p className="text-sm text-gray-500">
                            <strong>Data Adicionado:</strong>{' '}
                            {new Date(paciente.dateAdded).toLocaleDateString()}
                          </p>
                          {paciente.observacoes && (
                            <p className="text-sm text-gray-500">
                              <strong>Observações:</strong> {paciente.observacoes}
                            </p>
                          )}
                        </div>
                        <CheckIcon className="h-6 w-6 text-green-500" />
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600 text-center">
                      Nenhum paciente disponível para esta solicitação.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {showConfirmBox && selectedPaciente && selectedSolicitacao && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white w-full max-w-md rounded-3xl shadow-lg p-8 relative">
                <button
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowConfirmBox(false)}
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
                <div className="flex items-center mb-6">
                  <ExclamationTriangleIcon className="h-8 w-8 text-yellow-500 mr-4" />
                  <h3 className="text-2xl font-semibold text-gray-800">Confirmar Vinculação</h3>
                </div>
                <p className="text-gray-700 mb-6 text-center">
                  Deseja vincular o paciente <strong>{selectedPaciente.userData.nome}</strong> ao
                  aluno <strong>{selectedSolicitacao.alunoNome}</strong>?
                </p>
                <div className="flex justify-center space-x-4">
                  <button
                    className="py-2 px-6 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors"
                    onClick={() => setShowConfirmBox(false)}
                  >
                    Não
                  </button>
                  <button
                    className="py-2 px-6 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    onClick={confirmVinculo}
                  >
                    Sim
                  </button>
                </div>
              </div>
            </div>
          )}

          {showDetailsBox && selectedSolicitacao && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white w-full max-w-lg rounded-3xl shadow-lg p-8 relative overflow-y-auto max-h-screen">
                <button
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowDetailsBox(false)}
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
                <h3 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                  Detalhes da Solicitação
                </h3>
                <div className="space-y-6">
                  <div className="flex items-center">
                    <UserIcon className="h-6 w-6 text-indigo-600 mr-2" />
                    <p className="text-gray-700">
                      <strong>Aluno:</strong> {selectedSolicitacao.alunoNome}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <AcademicCapIcon className="h-6 w-6 text-indigo-600 mr-2" />
                    <p className="text-gray-700">
                      <strong>Período:</strong> {selectedSolicitacao.periodo}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <ClipboardDocumentListIcon className="h-6 w-6 text-indigo-600 mr-2" />
                    <p className="text-gray-700">
                      <strong>Disciplina:</strong> {selectedSolicitacao.disciplina}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <CalendarIcon className="h-6 w-6 text-indigo-600 mr-2" />
                    <p className="text-gray-700">
                      <strong>Data Solicitada:</strong> {selectedSolicitacao.dataSolicitada}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <ClockIcon className="h-6 w-6 text-indigo-600 mr-2" />
                    <p className="text-gray-700">
                      <strong>Horário Solicitado:</strong>{' '}
                      {selectedSolicitacao.horarioSolicitado}
                    </p>
                  </div>
                  <div className="flex items-start">
                    <InformationCircleIcon className="h-6 w-6 text-indigo-600 mr-2 mt-1" />
                    <p className="text-gray-700">
                      <strong>Observações:</strong> {selectedSolicitacao.observacoes}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
