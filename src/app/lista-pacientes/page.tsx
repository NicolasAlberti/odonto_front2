'use client';

import { useEffect, useState } from 'react';
import {
  CalendarIcon,
  ClipboardDocumentIcon,
  UserIcon,
  PhoneIcon,
  BuildingOfficeIcon,
  ExclamationCircleIcon,
  ArrowLeftIcon,
  UserGroupIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

export default function ListaPacientes() {
  const [pacientes, setPacientes] = useState<string[][]>([]);
  const [displayedPacientes, setDisplayedPacientes] = useState<string[][]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [prontuarioFilter, setProntuarioFilter] = useState('');
  const [clinicaFilter, setClinicaFilter] = useState('');
  const [dataNascimentoFilter, setDataNascimentoFilter] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedPaciente, setSelectedPaciente] = useState<string[] | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updatedPeriodo, setUpdatedPeriodo] = useState('');
  const [updatedObservacao, setUpdatedObservacao] = useState('');
  const [updatedContato, setUpdatedContato] = useState('');
  const [showPatientList, setShowPatientList] = useState(false); // Controle para alternar entre o painel e a lista

  const itemsPerBatch = 50;

  useEffect(() => {
    const fetchPacientes = async () => {
      try {
        const response = await fetch('/api/googleSheets?tab=LISTA_DE_ESPERA');
        const result = await response.json();
        setPacientes(result);

        // Load first batch of patients
        setDisplayedPacientes(result.slice(0, itemsPerBatch));
      } catch (error) {
        console.error('Failed to fetch patients:', error);
      }
    };

    fetchPacientes();
  }, []);

  useEffect(() => {
    const filtered = pacientes.filter((row) => {
      const matchesSearchQuery = row[3]?.toLowerCase().includes(searchQuery.toLowerCase()) ?? true;
      const matchesProntuario = row[2]?.toLowerCase().includes(prontuarioFilter.toLowerCase()) ?? true;
      const matchesClinica = row[1]?.toLowerCase().includes(clinicaFilter.toLowerCase()) ?? true;
      const matchesDataNascimento = row[4]?.toLowerCase().includes(dataNascimentoFilter.toLowerCase()) ?? true;
      const needsContact = row[9]?.trim() === ''; // Verifica se a célula está vazia
      const notVinculado = row[11] !== 'Vinculado'; // Verifica se a coluna L (índice 11) não é "Vinculado"

      return (
        matchesSearchQuery &&
        matchesProntuario &&
        matchesClinica &&
        matchesDataNascimento &&
        needsContact &&
        notVinculado
      );
    });

    setDisplayedPacientes(filtered.slice(0, itemsPerBatch));
  }, [searchQuery, prontuarioFilter, clinicaFilter, dataNascimentoFilter, pacientes]);

  const loadMore = () => {
    const nextBatch = displayedPacientes.length + itemsPerBatch;
    setDisplayedPacientes(pacientes.slice(0, nextBatch));
  };

  const handleDetailsClick = (paciente: string[]) => {
    setSelectedPaciente(paciente);
    setShowDetailsModal(true);
  };

  const handleUpdateClick = () => {
    setUpdatedPeriodo(selectedPaciente ? selectedPaciente[7] : '');
    setUpdatedObservacao(selectedPaciente ? selectedPaciente[8] : '');
    setUpdatedContato(selectedPaciente ? selectedPaciente[9] : '');
    setShowUpdateModal(true);
    setShowDetailsModal(false);
  };

  const handleUpdateSubmit = async () => {
    if (selectedPaciente) {
      try {
        const rowIndex = pacientes.indexOf(selectedPaciente) + 1; // Adiciona 1 para alinhar com o índice da planilha

        const response = await fetch('/api/googleSheets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nome: selectedPaciente[3],
            periodo: updatedPeriodo,
            observacao: updatedObservacao,
            contato: updatedContato,
            rowIndex,  // Certifique-se de que rowIndex é passado corretamente
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to update Google Sheets');
        }

        const updatedPacientes = pacientes.map((p) =>
          p === selectedPaciente
            ? [p[0], p[1], p[2], p[3], p[4], p[5], p[6], updatedPeriodo, updatedObservacao, updatedContato]
            : p
        );
        setPacientes(updatedPacientes);
        setDisplayedPacientes(updatedPacientes.slice(0, displayedPacientes.length));

        setShowUpdateModal(false);
      } catch (error) {
        console.error('Error updating Google Sheets:', error);
      }
    }
  };

  // Estatísticas calculadas
  const totalPacientes = pacientes.length;
  const pacientesComContato = pacientes.filter((row) => row[9]?.trim() === '').length; // Coluna J é o índice 9
  const pacientesAgendados = pacientes.filter((row) => row[11] === 'TRUE').length;

  const clinicas = pacientes.reduce((acc: Record<string, number>, row) => {
    const clinica = row[1];
    if (clinica) {
      acc[clinica] = (acc[clinica] || 0) + 1;
    }
    return acc;
  }, {});

  // Função para filtrar por clínica
  const handleClinicaClick = (clinica: string) => {
    setClinicaFilter(clinica);
    setShowPatientList(true);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {!showPatientList ? (
        <>
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Painel de Informações dos Pacientes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center space-x-4">
                <UserGroupIcon className="h-10 w-10 text-blue-500" />
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Total de Pacientes</h3>
                  <p className="text-3xl text-gray-700 mt-2">{totalPacientes}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center space-x-4">
                <ExclamationCircleIcon className="h-10 w-10 text-red-500" />
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Precisa de Contato</h3>
                  <p className="text-3xl text-gray-700 mt-2">{pacientesComContato}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center space-x-4">
                <CheckCircleIcon className="h-10 w-10 text-green-500" />
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Pacientes Agendados</h3>
                  <p className="text-3xl text-gray-700 mt-2">{pacientesAgendados}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md col-span-2 lg:col-span-3">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <BuildingOfficeIcon className="h-6 w-6 text-blue-500" />
                <span>Pacientes por Clínica</span>
              </h3>
              <ul className="divide-y divide-gray-200">
                {Object.entries(clinicas).map(([clinica, count], index) => (
                  <li
                    key={index}
                    className="py-3 flex items-center justify-between cursor-pointer transition-colors duration-200 hover:bg-gray-100"
                    onClick={() => handleClinicaClick(clinica)}
                  >
                    <div className="flex items-center">
                      <div className="h-8 w-8 flex items-center justify-center rounded-full bg-blue-100 text-blue-500 mr-4">
                        <BuildingOfficeIcon className="h-5 w-5" />
                      </div>
                      <span className="text-gray-700 font-medium text-lg">{clinica}</span>
                    </div>
                    <span className="text-white bg-blue-500 px-3 py-1 rounded-full text-sm font-semibold">
                      {count} Pacientes
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setShowPatientList(true)}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600 transition-colors"
            >
              Visualizar Lista de Pacientes
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-800 flex items-center space-x-2">
              <ClipboardDocumentIcon className="h-8 w-8 text-gray-600" />
              <span>Lista de Pacientes</span>
            </h2>
            <button
              onClick={() => setShowPatientList(false)}
              className="flex items-center px-4 py-2 bg-gray-300 text-gray-800 rounded-lg shadow hover:bg-gray-400 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5 mr-2" />
              <span>Voltar às Estatísticas</span>
            </button>
          </div>

          {/* Filtros Básicos */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Filtrar por nome..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <UserIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Filtrar por prontuário..."
                value={prontuarioFilter}
                onChange={(e) => setProntuarioFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <ClipboardDocumentIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>

          {/* Filtro Avançado Toggle */}
          <div className="mb-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={showAdvancedFilters}
                onChange={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="form-checkbox h-5 w-5 text-blue-600"
              />
              <span className="ml-2 text-gray-700">Exibir Filtros Avançados?</span>
            </label>
          </div>

          {/* Filtros Avançados */}
          {showAdvancedFilters && (
            <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filtrar por clínica..."
                  value={clinicaFilter}
                  onChange={(e) => setClinicaFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <BuildingOfficeIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filtrar por data de nascimento..."
                  value={dataNascimentoFilter}
                  onChange={(e) => setDataNascimentoFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <CalendarIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </div>
          )}

          {/* Cards Horizontais de Pacientes */}
          <div className="space-y-4">
            {displayedPacientes.length === 0 ? (
              <p className="text-gray-600 text-center">Nenhum paciente encontrado.</p>
            ) : (
              displayedPacientes.map((row, index) => (
                <div
                  key={index}
                  className="bg-white p-4 rounded-lg shadow-md flex items-center justify-between transition-colors duration-200 hover:bg-gray-100"
                >
                  <div className="flex items-center space-x-4">
                    <UserIcon className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="text-lg font-semibold text-gray-800">Paciente: {row[3]}</p>
                      <p className="text-sm text-gray-500">Prontuário: {row[2]}</p>
                      <p className="text-sm text-gray-500">Clínica: {row[1]}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <CalendarIcon className="h-5 w-5 text-gray-500" />
                      <p className="text-sm text-gray-600">{row[4]}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <PhoneIcon className="h-5 w-5 text-gray-500" />
                      <p className="text-sm text-gray-600">{row[6]}</p>
                    </div>
                    <button
                      className="py-2 px-4 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600 transition-colors"
                      onClick={() => handleDetailsClick(row)}
                    >
                      Detalhes
                    </button>
                    {row[10] === 'TRUE' && (
                      <div className="flex items-center space-x-2">
                        <ExclamationCircleIcon className="h-6 w-6 text-red-500" />
                        <p className="text-sm text-red-600">Precisa de Contato</p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Botão para carregar mais pacientes */}
          <div className="mt-8 flex justify-center">
            {displayedPacientes.length < pacientes.length && (
              <button
                onClick={loadMore}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600 transition-colors"
              >
                Carregar mais pacientes
              </button>
            )}
          </div>

          {/* Modal de Detalhes */}
          {showDetailsModal && selectedPaciente && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20 transition-opacity duration-300">
              <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full">
                <h3 className="text-xl font-semibold mb-4">Detalhes do Paciente</h3>
                <p><strong>Paciente:</strong> {selectedPaciente[3]}</p>
                <p><strong>Prontuário:</strong> {selectedPaciente[2]}</p>
                <p><strong>Idade:</strong> {selectedPaciente[5]}</p>
                <p><strong>Período:</strong> {selectedPaciente[7]}</p>
                <p><strong>Observação:</strong> {selectedPaciente[8]}</p>
                <p><strong>Precisa de Contato:</strong> {selectedPaciente[9]}</p>
                <div className="flex justify-end space-x-4 mt-6">
                  <button
                    className="py-2 px-4 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors duration-200"
                    onClick={() => setShowDetailsModal(false)}
                  >
                    Fechar
                  </button>
                  <button
                    className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
                    onClick={handleUpdateClick}
                  >
                    Atualizar Dados
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal de Atualização */}
          {showUpdateModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20 transition-opacity duration-300">
              <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full">
                <h3 className="text-xl font-semibold mb-4">Atualizar Dados do Paciente</h3>
                <div className="mb-4">
                  <label className="block text-gray-700 font-medium mb-2">Período:</label>
                  <select
                    value={updatedPeriodo}
                    onChange={(e) => setUpdatedPeriodo(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="Matutino">Matutino</option>
                    <option value="Vespertino">Vespertino</option>
                    <option value="Noturno">Noturno</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 font-medium mb-2">Observação:</label>
                  <textarea
                    value={updatedObservacao}
                    onChange={(e) => setUpdatedObservacao(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 font-medium mb-2">Precisa de Contato:</label>
                  <select
                    value={updatedContato}
                    onChange={(e) => setUpdatedContato(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="Whatsapp">Whatsapp</option>
                    <option value="Whatsapp Enviado">Whatsapp Enviado</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    className="py-2 px-4 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors duration-200"
                    onClick={() => setShowUpdateModal(false)}
                  >
                    Fechar
                  </button>
                  <button
                    className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
                    onClick={handleUpdateSubmit}
                  >
                    Atualizar
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
