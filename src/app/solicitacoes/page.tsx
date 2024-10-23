'use client';

import { useEffect, useState } from 'react';
import { FunnelIcon, MagnifyingGlassIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

const SolicitacoesPage = () => {
  const [data, setData] = useState<string[][]>([]);
  const [filteredData, setFilteredData] = useState<string[][]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/googleSheets?tab=SOLICITACAO_QRCODE');
        const result = await response.json();
        setData(result);
        setFilteredData(result); // Inicialmente, sem filtros aplicados
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = data.filter(row =>
      row[4].toLowerCase().includes(query.toLowerCase()) || // Nome do Aluno
      row[3].toLowerCase().includes(query.toLowerCase())    // Período
    );
    setFilteredData(filtered);
  };

  const handleToggleDetails = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold text-gray-800 mb-4">Solicitações de Paciente</h1>

      {/* Filtros e Pesquisa */}
      <div className="flex items-center mb-6 space-x-4">
        <div className="relative w-1/3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Buscar por nome do aluno ou período..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
        <button className="flex items-center p-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600">
          <FunnelIcon className="h-5 w-5 mr-2" />
          <span>Filtrar</span>
        </button>
      </div>

      {/* Tabela de Solicitações */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white shadow rounded-lg">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b-2 border-gray-200">Status</th>
              <th className="py-2 px-4 border-b-2 border-gray-200">Data/Hora</th>
              <th className="py-2 px-4 border-b-2 border-gray-200">Aluno</th>
              <th className="py-2 px-4 border-b-2 border-gray-200">Disciplina</th>
              <th className="py-2 px-4 border-b-2 border-gray-200">Data Solicitada</th>
              <th className="py-2 px-4 border-b-2 border-gray-200">Horário</th>
              <th className="py-2 px-4 border-b-2 border-gray-200">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((row, index) => (
                <>
                  <tr key={index} className="hover:bg-gray-50 transition cursor-pointer">
                    <td className="py-2 px-4 border-b border-gray-200 text-center">
                      {row[0] === 'OK' ? (
                        <CheckCircleIcon className="h-6 w-6 text-green-500" />
                      ) : (
                        <XCircleIcon className="h-6 w-6 text-red-500" />
                      )}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">{row[1]}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{row[4]}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{row[7]}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{row[8]}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{row[9]}</td>
                    <td className="py-2 px-4 border-b border-gray-200 text-center">
                      <button
                        className="text-blue-500 hover:underline"
                        onClick={() => handleToggleDetails(index)}
                      >
                        {expandedIndex === index ? 'Ocultar' : 'Detalhes'}
                      </button>
                    </td>
                  </tr>

                  {/* Detalhes da Solicitação */}
                  {expandedIndex === index && (
                    <tr key={`${index}-details`}>
                      <td colSpan={7} className="bg-gray-50 py-4 px-4 border-b border-gray-200">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p><strong>Status:</strong> {row[0]}</p>
                            <p><strong>Data/Hora:</strong> {row[1]}</p>
                            <p><strong>Email:</strong> {row[2]}</p>
                            <p><strong>Período:</strong> {row[3]}</p>
                            <p><strong>Aluno:</strong> {row[4]}</p>
                          </div>
                          <div>
                            <p><strong>Telefone:</strong> {row[5]}</p>
                            <p><strong>Dia da Semana:</strong> {row[6]}</p>
                            <p><strong>Disciplina:</strong> {row[7]}</p>
                            <p><strong>Data Solicitada:</strong> {row[8]}</p>
                            <p><strong>Horário Solicitado:</strong> {row[9]}</p>
                            <p><strong>Observações:</strong> {row[10]}</p>
                          </div>
                        </div>
                        <div className="mt-4">
                          <p><strong>Paciente Agendado:</strong> {row[11]}</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center py-4">Nenhuma solicitação encontrada.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SolicitacoesPage;
