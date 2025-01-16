'use client';

import { useEffect, useState } from 'react';
import { MagnifyingGlassIcon, UserIcon, ClipboardDocumentCheckIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

export default function Home() {
  const [data, setData] = useState<string[][]>([]);
  const [filteredData, setFilteredData] = useState<string[][]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [pacienteFilter, setPacienteFilter] = useState('');
  const [prontuarioFilter, setProntuarioFilter] = useState('');
  const [clinicaFilter, setClinicaFilter] = useState('');
  const [periodoFilter, setPeriodoFilter] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showObservationsModal, setShowObservationsModal] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch('/api/googleSheets');
      const result = await response.json();
      const pendingData = result.filter((row: string[]) => !row[8]); // Verifica se a coluna "Encaminhado?" está vazia
      setData(pendingData);
      setFilteredData(pendingData); // Inicialmente, sem filtros aplicados
    };

    fetchData();
  }, []);

  useEffect(() => {
    setFilteredData(
      data.filter((row) => {
        const matchesSearchQuery =
          row[2].toLowerCase().includes(searchQuery.toLowerCase());

        const matchesPaciente = row[3].toLowerCase().includes(pacienteFilter.toLowerCase());
        const matchesProntuario = row[4].toLowerCase().includes(prontuarioFilter.toLowerCase());
        const matchesClinica = row[5].toLowerCase().includes(clinicaFilter.toLowerCase());
        const matchesPeriodo = row[6].toLowerCase().includes(periodoFilter.toLowerCase());

        return matchesSearchQuery && matchesPaciente && matchesProntuario && matchesClinica && matchesPeriodo;
      })
    );
  }, [searchQuery, pacienteFilter, prontuarioFilter, clinicaFilter, periodoFilter, data]);

  const handleEncaminhar = (index: number) => {
    setCurrentIndex(index);
    setShowModal(true);
  };

  const confirmEncaminhar = async () => {
    if (currentIndex !== null) {
      const date = new Date();
      const formattedDate = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getFullYear()).slice(-2)} - ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  
      const selectedRow = data[currentIndex];
  
      try {
        const response = await fetch('/api/googleSheets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nome: selectedRow[2], // Nome do aluno
            status: 'Encaminhado',
            date: formattedDate
          }),
        });
  
        if (!response.ok) {
          throw new Error('Failed to update Google Sheets');
        }
  
        // Remover o card da lista após a atualização
        const updatedData = data.filter((_, idx) => idx !== currentIndex);
        setData(updatedData);
        setFilteredData(updatedData);
  
      } catch (error) {
        console.error('Error updating Google Sheets:', error);
      }
  
      setShowModal(false);
      setCurrentIndex(null);
    }
  };

  const handleObservations = (index: number) => {
    setCurrentIndex(index);
    setShowObservationsModal(true);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Encaminhamentos</h2>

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
          <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Filtrar por paciente..."
            value={pacienteFilter}
            onChange={(e) => setPacienteFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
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
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Filtrar por prontuário..."
              value={prontuarioFilter}
              onChange={(e) => setProntuarioFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Filtrar por clínica..."
              value={clinicaFilter}
              onChange={(e) => setClinicaFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Filtrar por período..."
              value={periodoFilter}
              onChange={(e) => setPeriodoFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
      )}

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredData.map((row, index) => (
          <div
            key={index}
            className="bg-white p-6 rounded-lg shadow-lg flex flex-col justify-between transform transition-transform duration-300 hover:scale-105 hover:shadow-2xl"
          >
            <div className="flex items-center mb-4">
              <UserIcon className="h-8 w-8 text-blue-500 mr-4" />
              <div>
                <p className="text-lg font-semibold text-gray-800">Nome: {row[2]}</p>
                <p className="text-sm text-gray-500">Paciente: {row[3]}</p>
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-4">
              <p><strong>Prontuário:</strong> {row[4]}</p>
              <p><strong>Clínica:</strong> {row[5]}</p>
              <p><strong>Período:</strong> {row[6]}</p>
            </div>
            <div className="flex flex-wrap justify-between items-center mt-4 space-y-2 sm:space-y-0">
              <div className="flex items-center">
                <ClipboardDocumentCheckIcon className={`h-6 w-6 text-yellow-500`} />
                <p className="ml-2 text-sm text-gray-600">Pendente</p>
              </div>
              <div className="flex flex-wrap justify-center w-full sm:w-auto sm:space-x-2">
                <button
                  className="py-2 px-4 w-full sm:w-auto rounded-lg text-white bg-blue-500 hover:bg-blue-600 transition-colors duration-200 mt-2 sm:mt-0"
                  onClick={() => handleEncaminhar(index)}
                >
                  Encaminhar
                </button>
                <button
                  className="py-2 px-4 w-full sm:w-auto rounded-lg text-white bg-gray-500 hover:bg-gray-600 transition-colors duration-200 mt-2 sm:mt-0"
                  onClick={() => handleObservations(index)}
                >
                  Observações
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de confirmação de encaminhamento */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20 transition-opacity duration-300">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
            <div className="flex items-center mb-4">
              <ExclamationCircleIcon className="h-8 w-8 text-yellow-500 mr-2" />
              <h3 className="text-xl font-semibold">Confirmar Encaminhamento</h3>
            </div>
            <p className="mb-6">Deseja confirmar o Encaminhamento?</p>
            <div className="flex justify-end space-x-4">
              <button
                className="py-2 px-4 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors duration-200"
                onClick={() => setShowModal(false)}
              >
                Não
              </button>
              <button
                className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
                onClick={confirmEncaminhar}
              >
                Sim
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Observações */}
      {showObservationsModal && currentIndex !== null && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20 transition-opacity duration-300">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Observações</h3>
            <p className="mb-4"><strong>Nome do Aluno:</strong> {data[currentIndex][2]}</p>
            <p className="mb-4"><strong>Observações:</strong> {data[currentIndex][7]}</p>
            <div className="flex justify-end">
              <button
                className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
                onClick={() => setShowObservationsModal(false)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
