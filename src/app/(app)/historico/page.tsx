'use client';

import { useState, useEffect } from 'react';
import {
  CalendarIcon,
  ClipboardDocumentIcon,
  UserIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';

export default function Historico() {
  const [historico, setHistorico] = useState<string[][]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null); // Controla qual item está expandido

  useEffect(() => {
    const fetchHistorico = async () => {
      try {
        const response = await fetch('/api/googleSheets?tab=ENCAMINHAMENTO_QRCODE');
        const result = await response.json();

        const encaminhadoData = result.slice(1).filter((row: string[]) => row[8] === 'Encaminhado');
        setHistorico(encaminhadoData);
      } catch (error) {
        console.error('Erro ao buscar dados do histórico:', error);
      }
    };

    fetchHistorico();
  }, []);

  const toggleDetails = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index); // Alterna entre abrir e fechar o item
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Histórico de Encaminhamentos</h2>
      <div className="bg-white shadow-xl rounded-lg p-6">
        {historico.length === 0 ? (
          <p className="text-gray-600 text-center">Nenhum encaminhamento encontrado.</p>
        ) : (
          <div className="space-y-4">
            {historico.map((row, index) => (
              <div key={index}>
                <div
                  className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center bg-white p-4 rounded-lg shadow hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                  onClick={() => toggleDetails(index)}
                >
                  <div className="flex items-center mb-2 sm:mb-0">
                    <UserIcon className="h-6 w-6 text-blue-500 mr-3" />
                    <div>
                      <p className="text-lg font-semibold text-gray-800">{row[2]}</p>
                      <p className="text-sm text-gray-500">{row[3]}</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6">
                    <div className="flex items-center text-sm text-gray-600">
                      <ClipboardDocumentIcon className="h-5 w-5 text-blue-500 mr-2" />
                      <span>{row[4]}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 mt-2 sm:mt-0">
                      <CalendarIcon className="h-5 w-5 text-green-500 mr-2" />
                      <span>{row[9]}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 mt-2 sm:mt-0">
                      {activeIndex === index ? (
                        <ChevronUpIcon className="h-5 w-5 text-gray-400 ml-2" />
                      ) : (
                        <ChevronDownIcon className="h-5 w-5 text-gray-400 ml-2" />
                      )}
                    </div>
                  </div>
                </div>

                {activeIndex === index && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg shadow-inner">
                    <h4 className="text-lg font-semibold text-gray-700 mb-2">Detalhes do Encaminhamento</h4>
                    <p className="text-sm text-gray-600 mb-2"><strong>Nome do Aluno:</strong> {row[2]}</p>
                    <p className="text-sm text-gray-600 mb-2"><strong>Paciente:</strong> {row[3]}</p>
                    <p className="text-sm text-gray-600 mb-2"><strong>Prontuário:</strong> {row[4]}</p>
                    <p className="text-sm text-gray-600 mb-2"><strong>Clínica:</strong> {row[5]}</p>
                    <p className="text-sm text-gray-600 mb-2"><strong>Período:</strong> {row[6]}</p>
                    <p className="text-sm text-gray-600"><strong>Data do Encaminhamento:</strong> {row[9]}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
