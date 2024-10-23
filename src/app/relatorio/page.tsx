// src/app/relatorio/page.tsx

'use client';

import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { MdCheckCircle, MdCancel, MdEvent } from 'react-icons/md'; // Adicionando ícone MdEvent
import { AiOutlineReload, AiOutlineLoading3Quarters } from 'react-icons/ai';
import Modal from 'react-modal';
import { generateReportData, ReportData } from '../../utils/generateReportData';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import debounce from 'lodash.debounce';

// Interface para as opções de Disciplina
interface DisciplinaOption {
  value: string;
  label: string;
}

// Interface para os dados dos eventos (Calendário)
interface EventData {
  id: string;
  alunoNome: string;
  pacienteNome: string;
  dataSolicitada: string;
  periodo: string;
  category: string;
  horarioSolicitado: string;
  presenceStatus: 'present' | 'absent' | 'Não Validado';
}

// Definição das opções de Disciplina fixas conforme solicitado
const disciplinaOptions: DisciplinaOption[] = [
  { value: 'ALTA COMPLEXIDADE', label: 'ALTA COMPLEXIDADE' },
  { value: 'COI III', label: 'COI III' },
  { value: 'CCOE - COI II', label: 'CCOE - COI II' },
  { value: 'COI I - T2', label: 'COI I - T2' },
  { value: 'PNE', label: 'PNE' },
  { value: 'BUCOMAXILOFACIAL', label: 'BUCOMAXILOFACIAL' },
  { value: 'CCOE - ODONTOGERIATRIA', label: 'CCOE - ODONTOGERIATRIA' },
];

// Estilos personalizados para o React Select
const customSelectStyles = {
  control: (base: any) => ({
    ...base,
    borderRadius: '0.375rem', // rounded-md
    borderColor: '#d1d5db', // border-gray-300
    padding: '0.5rem',
    boxShadow: 'none',
    '&:hover': {
      borderColor: '#a1a1aa', // border-gray-400
    },
  }),
  menu: (base: any) => ({
    ...base,
    borderRadius: '0.375rem', // rounded-md
    marginTop: '0.25rem',
    zIndex: 9999,
  }),
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isSelected
      ? '#3b82f6'
      : state.isFocused
      ? '#e5e7eb'
      : 'white',
    color: state.isSelected ? 'white' : 'black',
    cursor: 'pointer',
  }),
};

const RelatorioPage: React.FC = () => {
  const [events, setEvents] = useState<EventData[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<EventData[]>([]); // Estado para eventos filtrados
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Estados para o modal de detalhes do evento
  const [modalIsOpen, setModalIsOpen] = useState<boolean>(false);
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);

  // Estados para os filtros
  const [selectedDisciplina, setSelectedDisciplina] = useState<DisciplinaOption | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [alunoFilter, setAlunoFilter] = useState<string>('');
  const [pacienteFilter, setPacienteFilter] = useState<string>('');

  // Debounce para filtros de texto
  const debouncedSetAlunoFilter = useMemo(
    () => debounce((value: string) => setAlunoFilter(value), 300),
    []
  );

  const debouncedSetPacienteFilter = useMemo(
    () => debounce((value: string) => setPacienteFilter(value), 300),
    []
  );

  useEffect(() => {
    return () => {
      debouncedSetAlunoFilter.cancel();
      debouncedSetPacienteFilter.cancel();
    };
  }, [debouncedSetAlunoFilter, debouncedSetPacienteFilter]);

  // Função para buscar eventos da API interna (VINCULOS)
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get('/api/googleSheets', {
          params: { tab: 'VINCULOS' }, // Agora a API processa "VINCULOS" corretamente
        });
        const fetchedEvents: EventData[] = response.data; // Agora, response.data já contém EventData[]

        console.log('Dados Recebidos:', fetchedEvents); // Log para inspecionar os dados

        // Verifique se fetchedEvents é um array
        if (!Array.isArray(fetchedEvents)) {
          throw new Error('Dados recebidos não são um array.');
        }

        // Atualizar o estado com os eventos recebidos
        setEvents(fetchedEvents);
        setFilteredEvents(fetchedEvents); // Inicialmente, todos os eventos são exibidos

        // Gerar dados de relatório
        const report = generateReportData(fetchedEvents);
        console.log('Report Data:', report); // Verificar se está correto
        setReportData(report);
      } catch (err: any) {
        console.error('Erro ao buscar eventos:', err);
        setError('Falha ao carregar eventos.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Função para aplicar filtros
  useEffect(() => {
    let filtered = [...events];

    // Filtro por Disciplina
    if (selectedDisciplina) {
      filtered = filtered.filter(event => event.category === selectedDisciplina.value);
    }

    // Filtro por Data Início
    if (startDate) {
      filtered = filtered.filter(event => {
        const [dia, mes, ano] = event.dataSolicitada?.split('/') || ['0', '0', '0'];
        const eventDate = new Date(`${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`);
        return eventDate >= startDate;
      });
    }

    // Filtro por Nome do Aluno
    if (alunoFilter.trim() !== '') {
      filtered = filtered.filter(event => event.alunoNome?.toLowerCase().includes(alunoFilter.toLowerCase()));
    }

    // Filtro por Nome do Paciente
    if (pacienteFilter.trim() !== '') {
      filtered = filtered.filter(event => event.pacienteNome?.toLowerCase().includes(pacienteFilter.toLowerCase()));
    }

    setFilteredEvents(filtered); // Atualizar eventos filtrados

    // Atualizar os dados do relatório com os eventos filtrados
    const report = generateReportData(filtered);
    console.log('Filtered Report Data:', report); // Log para depuração
    setReportData(report);
  }, [selectedDisciplina, startDate, alunoFilter, pacienteFilter, events]);

  // Função para lidar com o clique em um evento na tabela
  const handleEventClick = (event: EventData) => {
    console.log('Evento Selecionado:', event); // Log para verificar o evento selecionado
    setSelectedEvent(event);
    setModalIsOpen(true);
  };

  // Função para limpar todos os filtros
  const clearFilters = () => {
    setSelectedDisciplina(null);
    setStartDate(null);
    setAlunoFilter('');
    setPacienteFilter('');
  };

  // Renderização condicional para carregamento e erros
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <AiOutlineLoading3Quarters className="animate-spin text-4xl text-blue-500" />
        <span className="ml-2 text-gray-600 text-lg">Carregando relatórios...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-red-500 text-lg">{error}</div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-100 p-4">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-center text-gray-800">Relatório de Eventos</h1>
      </header>

      {/* Seção de Filtros */}
      <div className="mb-8 bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Filtros</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Filtro por Disciplina */}
          <div>
            <label className="block mb-1 font-semibold text-gray-700">Disciplina:</label>
            <Select
              options={disciplinaOptions}
              value={selectedDisciplina}
              onChange={(option) => setSelectedDisciplina(option)}
              isClearable
              placeholder="Selecione uma disciplina"
              styles={customSelectStyles}
            />
          </div>

          {/* Filtro por Data Início */}
          <div>
            <label className="block mb-1 font-semibold text-gray-700">Data Início:</label>
            <DatePicker
              selected={startDate}
              onChange={(date: Date | null) => setStartDate(date)}
              dateFormat="dd/MM/yyyy"
              isClearable
              placeholderText="Selecione a data de início"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filtro por Nome do Aluno */}
          <div>
            <label className="block mb-1 font-semibold text-gray-700">Nome do Aluno:</label>
            <input
              type="text"
              onChange={(e) => debouncedSetAlunoFilter(e.target.value)}
              placeholder="Buscar por aluno"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filtro por Nome do Paciente */}
          <div>
            <label className="block mb-1 font-semibold text-gray-700">Nome do Paciente:</label>
            <input
              type="text"
              onChange={(e) => debouncedSetPacienteFilter(e.target.value)}
              placeholder="Buscar por paciente"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Botão para Limpar Filtros */}
        <div className="mt-4 flex justify-end">
          <button
            onClick={clearFilters}
            className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            <AiOutlineReload className="mr-2" />
            Limpar Filtros
          </button>
        </div>
      </div>

      {/* Resumo Geral */}
      {reportData && (
        <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
            <MdEvent className="text-blue-500 text-4xl mr-4" /> {/* Ícone Adicionado */}
            <div>
              <span className="text-2xl font-bold text-blue-500">{reportData.totalEvents}</span>
              <span className="block text-gray-700">Total de Eventos</span>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
            <MdCheckCircle className="text-green-500 text-4xl" />
            <span className="text-2xl font-bold text-blue-500 mt-2">{reportData.totalPresent}</span>
            <span className="text-gray-700 mt-1">Presenças</span>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
            <MdCancel className="text-red-500 text-4xl" />
            <span className="text-2xl font-bold text-blue-500 mt-2">{reportData.totalAbsent}</span>
            <span className="text-gray-700 mt-1">Ausências</span>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
            <AiOutlineReload className="text-yellow-500 text-4xl" />
            <span className="text-2xl font-bold text-blue-500 mt-2">{reportData.totalNotValidated}</span>
            <span className="text-gray-700 mt-1">Não Validados</span>
          </div>
        </div>
      )}

      {/* Gráfico de Presenças vs Ausências */}
      {reportData && (
        <div className="mb-8 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Presenças vs Ausências</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={[
                { status: 'Presente', count: reportData.totalPresent },
                { status: 'Ausente', count: reportData.totalAbsent },
                { status: 'Não Validado', count: reportData.totalNotValidated },
              ]}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tabela Detalhada de Eventos */}
      <div className="bg-white p-6 rounded-lg shadow-md overflow-x-auto">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Detalhes dos Eventos</h2>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aluno</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paciente</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data Solicitada</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Período</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Disciplina</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horário Solicitado</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Presença</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <tr
                  key={event.id}
                  className="hover:bg-gray-100 cursor-pointer"
                  onClick={() => handleEventClick(event)}
                >
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">{event.alunoNome}</td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">{event.pacienteNome}</td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">{event.dataSolicitada}</td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">{event.periodo}</td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">{event.category}</td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-800">{event.horarioSolicitado}</td>
                  <td className="px-4 py-2 whitespace-nowrap text-sm">
                    {event.presenceStatus === 'present' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Presente
                      </span>
                    )}
                    {event.presenceStatus === 'absent' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Ausente
                      </span>
                    )}
                    {event.presenceStatus === 'Não Validado' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Não Validado
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-4 py-4 text-center text-gray-500">
                  Nenhum evento encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal para Detalhes do Evento */}
      {selectedEvent && (
        <Modal
          isOpen={modalIsOpen}
          onRequestClose={() => setModalIsOpen(false)}
          contentLabel="Detalhes do Evento"
          className="max-w-3xl w-full mx-4 md:mx-auto mt-10 bg-white p-8 rounded-2xl shadow-2xl overflow-auto"
          overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
          ariaHideApp={false}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Detalhes do Evento</h2>
            <button
              onClick={() => setModalIsOpen(false)}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <MdCancel size={28} />
            </button>
          </div>
          <div className="space-y-4">
            {/* Exibindo todos os campos disponíveis */}
            <div>
              <span className="font-semibold">ID:</span> {selectedEvent.id}
            </div>
            <div>
              <span className="font-semibold">Aluno:</span> {selectedEvent.alunoNome || 'N/A'}
            </div>
            <div>
              <span className="font-semibold">Paciente:</span> {selectedEvent.pacienteNome || 'N/A'}
            </div>
            <div>
              <span className="font-semibold">Data Solicitada:</span> {selectedEvent.dataSolicitada || 'N/A'}
            </div>
            <div>
              <span className="font-semibold">Período:</span> {selectedEvent.periodo || 'N/A'}
            </div>
            <div>
              <span className="font-semibold">Disciplina:</span> {selectedEvent.category || 'N/A'}
            </div>
            <div>
              <span className="font-semibold">Horário Solicitado:</span> {selectedEvent.horarioSolicitado || 'N/A'}
            </div>
            <div>
              <span className="font-semibold">Presença:</span>{' '}
              {selectedEvent.presenceStatus === 'present' && (
                <span className="text-green-600">Presente</span>
              )}
              {selectedEvent.presenceStatus === 'absent' && (
                <span className="text-red-600">Ausente</span>
              )}
              {selectedEvent.presenceStatus === 'Não Validado' && (
                <span className="text-yellow-600">Não Validado</span>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default RelatorioPage;
