// src/app/vinculos-ativos/page.tsx

'use client';

import { useEffect, useState } from 'react';
import {
  MagnifyingGlassIcon,
  LinkIcon,
  UserIcon,
  CalendarIcon,
  BookOpenIcon,
  BuildingOfficeIcon,
  FunnelIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';
import axios from 'axios';

export default function VinculosAtivos() {
  const [vinculos, setVinculos] = useState<string[][]>([]);
  const [filteredVinculos, setFilteredVinculos] = useState<string[][]>([]);
  const [disciplinas, setDisciplinas] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<string>('');
  const [selectedVinculo, setSelectedVinculo] = useState<string[] | null>(null);
  const [showDetalhesBox, setShowDetalhesBox] = useState(false);
  const [addAgendaSuccess, setAddAgendaSuccess] = useState<string | null>(null);
  const [addAgendaError, setAddAgendaError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVinculos = async () => {
      try {
        const response = await fetch('/api/googleSheets?tab=VINCULOS');
        const result: string[][] = await response.json();

        if (result.length === 0) {
          setVinculos([]);
          setFilteredVinculos([]);
          setDisciplinas([]);
          return;
        }

        const vinculosSemCabecalho = result.slice(1); // Remove o cabeçalho
        setVinculos(vinculosSemCabecalho);
        setFilteredVinculos(vinculosSemCabecalho);

        const uniqueDisciplinas = Array.from(
          new Set(vinculosSemCabecalho.map((vinculo) => vinculo[4]))
        );
        setDisciplinas(uniqueDisciplinas);
      } catch (error) {
        console.error('Error fetching active links:', error);
      }
    };

    fetchVinculos();
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    filterVinculos(query, filter);
  };

  const handleFilterChange = (filter: string) => {
    setFilter(filter);
    filterVinculos(searchQuery, filter);
  };

  const filterVinculos = (query: string, filter: string) => {
    let filtered = vinculos;

    if (query) {
      filtered = filtered.filter(
        (vinculo) =>
          vinculo[0].toLowerCase().includes(query.toLowerCase()) ||
          vinculo[1].toLowerCase().includes(query.toLowerCase())
      );
    }

    if (filter) {
      filtered = filtered.filter((vinculo) => vinculo[4] === filter);
    }

    setFilteredVinculos(filtered);
  };

  const handleDetalhes = (vinculo: string[]) => {
    setSelectedVinculo(vinculo);
    setShowDetalhesBox(true);
    setAddAgendaSuccess(null);
    setAddAgendaError(null);
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Vínculos Ativos</h2>

      <div className="mb-6 flex flex-col md:flex-row items-center md:space-x-4 space-y-4 md:space-y-0">
        <div className="relative w-full">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Buscar por aluno ou paciente..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
        <div className="relative w-full md:w-auto">
          <select
            value={filter}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="w-full pl-3 pr-10 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Todas as Disciplinas</option>
            {disciplinas.map((disciplina, index) => (
              <option key={index} value={disciplina}>
                {disciplina}
              </option>
            ))}
          </select>
          <FunnelIcon className="absolute right-3 top-2.5 h-5 w-5 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <div className="space-y-6">
        {filteredVinculos.length === 0 ? (
          <p className="text-gray-600">Nenhum vínculo ativo encontrado.</p>
        ) : (
          filteredVinculos.map((vinculo, index) => (
            <div
              key={index}
              className="p-6 bg-white rounded-lg shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between space-y-4 md:space-y-0 md:space-x-4 hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-start md:items-center space-x-4">
                <UserIcon className="h-10 w-10 text-blue-500" />
                <div>
                  <h3 className="text-2xl font-semibold text-gray-800">{vinculo[0]}</h3>
                  <p className="text-lg text-gray-600">
                    <span className="font-semibold">Paciente:</span> {vinculo[1]}
                  </p>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-gray-500 flex items-center">
                      <CalendarIcon className="h-5 w-5 mr-2 text-gray-400" />
                      <span className="font-semibold">Data Solicitada:</span> {vinculo[2]}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center">
                      <LinkIcon className="h-5 w-5 mr-2 text-gray-400" />
                      <span className="font-semibold">Período:</span> {vinculo[3]}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center">
                      <BookOpenIcon className="h-5 w-5 mr-2 text-gray-400" />
                      <span className="font-semibold">Disciplina:</span> {vinculo[4]}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                {vinculo[6] ? ( // Presença está na coluna G (índice 6)
                  <div className="flex items-center">
                    <CheckCircleIcon className="h-5 w-5 text-green-500 mr-1" />
                    <span className="text-green-600 font-semibold">Agendado</span>
                  </div>
                ) : (
                  <div className="flex items-center">
                    <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500 mr-1" />
                    <span className="text-yellow-600 font-semibold">Aguardando Agendamento</span>
                  </div>
                )}
                <button
                  className={`py-2 px-4 rounded-lg shadow transition-colors ${
                    vinculo[6]
                      ? 'bg-green-500 hover:bg-green-600 text-white'
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
                  onClick={() => handleDetalhes(vinculo)}
                >
                  Detalhes
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showDetalhesBox && selectedVinculo && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white w-full max-w-lg rounded-lg shadow-lg p-6 relative">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setShowDetalhesBox(false)}
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">Detalhes do Vínculo</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <UserIcon className="h-6 w-6 text-blue-500 mr-2" />
                <p className="text-gray-700"><strong>Aluno:</strong> {selectedVinculo[0]}</p>
              </div>
              <div className="flex items-center">
                <BookOpenIcon className="h-6 w-6 text-blue-500 mr-2" />
                <p className="text-gray-700"><strong>Paciente:</strong> {selectedVinculo[1]}</p>
              </div>
              <div className="flex items-center">
                <ClipboardDocumentListIcon className="h-6 w-6 text-blue-500 mr-2" />
                <p className="text-gray-700"><strong>Disciplina:</strong> {selectedVinculo[4]}</p>
              </div>
              <div className="flex items-center">
                <BuildingOfficeIcon className="h-6 w-6 text-blue-500 mr-2" />
                <p className="text-gray-700">
                  <strong>Clínica:</strong> {selectedVinculo[6] || 'Aguardando Agendamento'}
                </p>
              </div>
            </div>
            <div className="flex justify-end space-x-4 mt-6">
              <button
                className="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg shadow hover:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400"
                onClick={() => setShowDetalhesBox(false)}
              >
                Cancelar
              </button>
            </div>
            {addAgendaSuccess && (
              <p className="mt-4 text-green-600">{addAgendaSuccess}</p>
            )}
            {addAgendaError && (
              <p className="mt-4 text-red-600">{addAgendaError}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
