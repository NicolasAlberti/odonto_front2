// src/app/check/page.tsx

"use client";

import React, { useState, useEffect, Fragment } from 'react';
import axios, { AxiosInstance } from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useForm } from 'react-hook-form';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import {
  FaDownload,
  FaFilePdf,
  FaList,
  FaTimes,
  FaSortUp,
  FaSortDown,
} from 'react-icons/fa';
import { Dialog, Transition } from '@headlessui/react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';
import ReactPaginate from 'react-paginate';

Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const api: AxiosInstance = axios.create({
  baseURL: 'http://10.95.40.69:8000',
  timeout: 5000,
});

interface Vinculos {
  id: string;
  alunoNome: string;
  pacienteNome: string;
  dataSolicitada: string;
  periodo?: string;
  category?: string;
  horarioSolicitado?: string;
  presenceStatus?: string;
  check?: string;
}

interface ChecklistLog {
  id: string;
  date: string;
  pdfName: string;
  generatedAt: string;
}

type SortConfig = {
  key: keyof Vinculos;
  direction: 'ascending' | 'descending';
} | null;

const CheckPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [reservations, setReservations] = useState<Vinculos[]>([]);
  const [filteredReservations, setFilteredReservations] = useState<Vinculos[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [checklistLogs, setChecklistLogs] = useState<ChecklistLog[]>([]);
  const [isLogModalOpen, setIsLogModalOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [categoriaFilter, setCategoriaFilter] = useState<string>('');
  const { register, handleSubmit } = useForm();

  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState<number>(0);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await api.get<Vinculos[]>('/api/events');
        const data: Vinculos[] = response.data;
        setReservations(data);
      } catch (error: any) {
        console.error('Erro ao buscar reservas:', error);
        if (error.response) {
          toast.error(`Erro: ${error.response.status} - ${error.response.data.detail || 'Erro no servidor.'}`);
        } else if (error.request) {
          toast.error('Erro de rede. Por favor, verifique sua conexão.');
        } else {
          toast.error('Ocorreu um erro inesperado.');
        }
      }
    };

    fetchReservations();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      const selectedDateString = selectedDate.toISOString().split('T')[0];
      let filtered = reservations.filter(
        (reservation) => reservation.dataSolicitada === selectedDateString
      );
      if (categoriaFilter) {
        filtered = filtered.filter(
          (reservation) => reservation.category === categoriaFilter
        );
      }
      setFilteredReservations(filtered);
      setCurrentPage(0);
    } else {
      setFilteredReservations([]);
    }
  }, [selectedDate, reservations, categoriaFilter]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await api.get<ChecklistLog[]>('/api/logs');
        const logs: ChecklistLog[] = response.data;
        setChecklistLogs(logs);
      } catch (error: any) {
        console.error('Erro ao buscar logs:', error);
        if (error.response) {
          toast.error(`Erro: ${error.response.status} - ${error.response.data.detail || 'Erro no servidor.'}`);
        } else if (error.request) {
          toast.error('Erro de rede. Por favor, verifique sua conexão.');
        } else {
          toast.error('Ocorreu um erro inesperado.');
        }
      }
    };

    fetchLogs();
  }, []);

  const onSubmit = async (data: any) => {
    setIsGenerating(true);
    try {
      const checkedIds = Object.keys(data).filter((key) => data[key] === true);
      if (checkedIds.length === 0) {
        toast.warn('Nenhuma reserva foi selecionada para atualização.');
        setIsGenerating(false);
        return;
      }

      await Promise.all(
        checkedIds.map(async (id) => {
          await api.put(`/api/events/${id}`, {
            check: 'SIM',
          });
        })
      );

      const updatedReservations = reservations.map((reservation) =>
        checkedIds.includes(reservation.id) ? { ...reservation, check: 'SIM' } : reservation
      );
      setReservations(updatedReservations);
      setFilteredReservations(
        updatedReservations.filter(
          (reservation) =>
            reservation.dataSolicitada === selectedDate?.toISOString().split('T')[0] &&
            (categoriaFilter ? reservation.category === categoriaFilter : true)
        )
      );
      toast.success('Check-List atualizado com sucesso!');

      const timestamp = new Date().toLocaleString();
      const pdfName = `Relatorio_CheckList_${formatDate(
        selectedDate?.toISOString().split('T')[0]
      )}_${Date.now()}.pdf`;
      const newLogData = {
        date: selectedDate?.toISOString().split('T')[0] || '',
        pdfName,
        generatedAt: timestamp,
      };

      const response = await api.post<ChecklistLog>('/api/logs', newLogData);
      const newLog: ChecklistLog = response.data;
      setChecklistLogs([newLog, ...checklistLogs]);

      generateReport();
    } catch (error: any) {
      console.error('Erro ao atualizar check-list:', error);
      if (error.response) {
        toast.error(`Erro: ${error.response.status} - ${error.response.data.detail || 'Erro no servidor.'}`);
      } else if (error.request) {
        toast.error('Erro de rede. Por favor, verifique sua conexão.');
      } else {
        toast.error('Ocorreu um erro inesperado.');
      }
    }
    setIsGenerating(false);
  };

  const generateReport = () => {
    if (!selectedDate) {
      toast.error('Selecione uma data primeiro.');
      return;
    }

    const report = filteredReservations.filter((reservation) => reservation.check === 'SIM');

    if (report.length === 0) {
      toast.warn('Nenhuma reserva marcada como "SIM" para a data selecionada.');
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text(
      `Relatório de Check-List - ${formatDate(selectedDate.toISOString().split('T')[0])}`,
      14,
      22
    );

    const tableColumn = ['Nome do Aluno', 'Nome do Paciente', 'Categoria', 'Horário Solicitado'];
    const tableRows: any[] = [];

    report.forEach((reservation) => {
      const reservationData = [
        reservation.alunoNome,
        reservation.pacienteNome,
        reservation.category || '',
        reservation.horarioSolicitado || '',
      ];
      tableRows.push(reservationData);
    });

    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 30,
    });

    const pdfName = `Relatorio_CheckList_${formatDate(
      selectedDate.toISOString().split('T')[0]
    )}_${Date.now()}.pdf`;
    doc.save(pdfName);
    toast.success('Relatório PDF gerado com sucesso!');
  };

  const formatDate = (dateStr: string | undefined): string => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const openLogModal = () => {
    setIsLogModalOpen(true);
  };

  const closeLogModal = () => {
    setIsLogModalOpen(false);
  };

  const requestSort = (key: keyof Vinculos) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedReservations = React.useMemo(() => {
    let sortableReservations = [...filteredReservations];

    if (sortConfig !== null) {
      sortableReservations.sort((a, b) => {
        if ((a[sortConfig.key] || '') < (b[sortConfig.key] || '')) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if ((a[sortConfig.key] || '') > (b[sortConfig.key] || '')) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return sortableReservations;
  }, [filteredReservations, sortConfig]);

  const filteredAndSearchedReservations = sortedReservations.filter(
    (reservation) =>
      (reservation.alunoNome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reservation.pacienteNome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (reservation.category || '').toLowerCase().includes(searchTerm.toLowerCase())) &&
      (categoriaFilter ? reservation.category === categoriaFilter : true)
  );

  const pageCount = Math.ceil(filteredAndSearchedReservations.length / itemsPerPage);
  const handlePageClick = (selectedItem: { selected: number }) => {
    setCurrentPage(selectedItem.selected);
  };
  const offset = currentPage * itemsPerPage;
  const currentPageData = filteredAndSearchedReservations.slice(offset, offset + itemsPerPage);

  const totalReservas = filteredReservations.length;
  const totalCheckSim = filteredReservations.filter((r) => r.check === 'SIM').length;
  const totalCheckNao = filteredReservations.filter((r) => r.check !== 'SIM').length;

  const categoryCountsInterface = filteredReservations.reduce((acc, curr) => {
    const category = curr.category || 'Outros';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categoryChartDataInterface = {
    labels: Object.keys(categoryCountsInterface),
    datasets: [
      {
        label: 'Distribuição de Categorias',
        data: Object.values(categoryCountsInterface),
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#8A2BE2', '#00FA9A', '#FF9F40', '#4BC0C0', '#9966FF', '#C9CBCF', '#FFCD56', '#FF6384', '#36A2EB', '#FFCE56', '#8A2BE2', '#00FA9A', '#FF9F40', '#4BC0C0', '#9966FF', '#C9CBCF', '#FFCD56'],
        hoverBackgroundColor: [
          '#FF6384CC',
          '#36A2EBCC',
          '#FFCE56CC',
          '#8A2BE2CC',
          '#00FA9ACC',
          '#FF9F40CC',
          '#4BC0C0CC',
          '#9966FFCC',
          '#C9CBCFCC',
          '#FFCD56CC',
          '#FF6384CC',
          '#36A2EBCC',
          '#FFCE56CC',
          '#8A2BE2CC',
          '#00FA9ACC',
          '#FF9F40CC',
          '#4BC0C0CC',
          '#9966FFCC',
          '#C9CBCFCC',
          '#FFCD56CC',
        ],
      },
    ],
  };

  const categorias = [
    "ALTA TECNOLOGIA",
    "ALTA COMPLEXIDADE",
    "BUCOMAXILOFACIAL",
    "COI 1",
    "COI 2",
    "COI 3",
    "CLÍNICA INFANTIL",
    "DIAGNÓSTICO BUCAL",
    "DENTÍSTICA",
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
  ];

  return (
    <div className="min-h-screen w-full bg-gray-100 p-0">
      <ToastContainer />
      <div className="min-h-screen w-full bg-white shadow-2xl rounded-none flex flex-col">
        <header className="w-full bg-indigo-600 text-white p-6 flex flex-col md:flex-row items-center justify-between">
          <h1 className="text-3xl font-extrabold text-center md:text-left">
            Sistema de Verificação - Check-List
          </h1>
          <div className="flex items-center mt-4 md:mt-0">
            <button
              onClick={openLogModal}
              className="flex items-center px-4 py-2 bg-indigo-500 hover:bg-indigo-700 text-white rounded-lg shadow transition duration-200"
            >
              <FaList className="mr-2" /> Ver Logs
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col lg:flex-row items-center lg:items-start mb-8 space-y-4 lg:space-y-0 lg:space-x-8">
            <div className="flex-1 w-full">
              <label className="block text-gray-700 mb-2 font-semibold">Selecione uma Data:</label>
              <DatePicker
                selected={selectedDate}
                onChange={(date: Date) => setSelectedDate(date)}
                dateFormat="dd/MM/yyyy"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
                placeholderText="Clique para selecionar uma data"
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-gray-700 mb-2 font-semibold">Filtrar por Categoria:</label>
              <select
                value={categoriaFilter}
                onChange={(e) => setCategoriaFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
              >
                <option value="">Todas as Categorias</option>
                {categorias.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {categoria}
                  </option>
                ))}
              </select>
            </div>
            {selectedDate && (
              <div className="flex-1 w-full">
                <div className="bg-blue-50 p-6 rounded-lg shadow-lg w-full">
                  <h2 className="text-2xl font-semibold text-blue-700 mb-4">Resumo</h2>
                  <div className="flex flex-wrap">
                    <div className="w-full sm:w-1/3 mb-4">
                      <div className="bg-white p-4 rounded-lg shadow flex items-center justify-center transition transform hover:scale-105">
                        <div>
                          <span className="text-4xl font-bold text-blue-600">{totalReservas}</span>
                          <p className="text-gray-700">Total Reservas</p>
                        </div>
                      </div>
                    </div>
                    <div className="w-full sm:w-1/3 mb-4">
                      <div className="bg-white p-4 rounded-lg shadow flex items-center justify-center transition transform hover:scale-105">
                        <div>
                          <span className="text-4xl font-bold text-green-600">{totalCheckSim}</span>
                          <p className="text-gray-700">Check-List Atualizado</p>
                        </div>
                      </div>
                    </div>
                    <div className="w-full sm:w-1/3 mb-4">
                      <div className="bg-white p-4 rounded-lg shadow flex items-center justify-center transition transform hover:scale-105">
                        <div>
                          <span className="text-4xl font-bold text-red-600">{totalCheckNao}</span>
                          <p className="text-gray-700">Pendentes</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {selectedDate && (
            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col">
              <div className="flex items-center mb-6 w-full">
                <input
                  type="text"
                  placeholder="Pesquisar por Aluno, Paciente ou Categoria"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
                />
              </div>

              <div className="mb-6 flex-1 w-full overflow-x-auto">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  Reservas para {formatDate(selectedDate.toISOString().split('T')[0])}
                </h2>
                {filteredAndSearchedReservations.length === 0 ? (
                  <p className="text-gray-600">Nenhuma reserva encontrada para esta data.</p>
                ) : (
                  <div className="w-full overflow-x-auto">
                    <table className="min-w-full bg-white border rounded-lg shadow">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            Selecionar
                          </th>
                          <th
                            className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider cursor-pointer select-none"
                            onClick={() => requestSort('alunoNome')}
                          >
                            <div className="flex items-center">
                              Nome do Aluno
                              {sortConfig?.key === 'alunoNome' &&
                                (sortConfig.direction === 'ascending' ? (
                                  <FaSortUp className="ml-1" />
                                ) : (
                                  <FaSortDown className="ml-1" />
                                ))}
                            </div>
                          </th>
                          <th
                            className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider cursor-pointer select-none"
                            onClick={() => requestSort('pacienteNome')}
                          >
                            <div className="flex items-center">
                              Nome do Paciente
                              {sortConfig?.key === 'pacienteNome' &&
                                (sortConfig.direction === 'ascending' ? (
                                  <FaSortUp className="ml-1" />
                                ) : (
                                  <FaSortDown className="ml-1" />
                                ))}
                            </div>
                          </th>
                          <th
                            className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider cursor-pointer select-none"
                            onClick={() => requestSort('category')}
                          >
                            <div className="flex items-center">
                              Categoria
                              {sortConfig?.key === 'category' &&
                                (sortConfig.direction === 'ascending' ? (
                                  <FaSortUp className="ml-1" />
                                ) : (
                                  <FaSortDown className="ml-1" />
                                ))}
                            </div>
                          </th>
                          <th className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            Horário
                          </th>
                          <th className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            Presença
                          </th>
                          <th className="px-4 py-3 border-b border-gray-200 text-center text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            Check
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentPageData.map((reservation) => (
                          <tr
                            key={reservation.id}
                            className="hover:bg-gray-100 transition duration-200"
                          >
                            <td className="px-4 py-3 border-b border-gray-200">
                              <input
                                type="checkbox"
                                {...register(reservation.id)}
                                defaultChecked={reservation.check === 'SIM'}
                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition duration-200"
                              />
                            </td>
                            <td className="px-4 py-3 border-b border-gray-200">
                              {reservation.alunoNome}
                            </td>
                            <td className="px-4 py-3 border-b border-gray-200">
                              {reservation.pacienteNome}
                            </td>
                            <td className="px-4 py-3 border-b border-gray-200">
                              {reservation.category}
                            </td>
                            <td className="px-4 py-3 border-b border-gray-200">
                              {reservation.horarioSolicitado}
                            </td>
                            <td className="px-4 py-3 border-b border-gray-200">
                              {reservation.presenceStatus}
                            </td>
                            <td className="px-4 py-3 border-b border-gray-200 text-center">
                              {reservation.check === 'SIM' ? (
                                <span className="text-green-500 font-semibold">SIM</span>
                              ) : (
                                <span className="text-red-500 font-semibold">NÃO</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {pageCount > 1 && (
                <div className="flex justify-center mb-6 w-full">
                  <ReactPaginate
                    previousLabel={'Anterior'}
                    nextLabel={'Próximo'}
                    breakLabel={'...'}
                    pageCount={pageCount}
                    marginPagesDisplayed={2}
                    pageRangeDisplayed={3}
                    onPageChange={handlePageClick}
                    containerClassName={'flex space-x-2 justify-center'}
                    pageClassName={
                      'px-3 py-1 border rounded-lg hover:bg-indigo-100 transition duration-200'
                    }
                    activeClassName={'bg-indigo-600 text-white'}
                    previousClassName={
                      'px-3 py-1 border rounded-lg hover:bg-indigo-100 transition duration-200'
                    }
                    nextClassName={
                      'px-3 py-1 border rounded-lg hover:bg-indigo-100 transition duration-200'
                    }
                    breakClassName={'px-3 py-1'}
                  />
                </div>
              )}

              {filteredReservations.length > 0 && (
                <div className="flex flex-col sm:flex-row justify-end space-y-4 sm:space-y-0 sm:space-x-4 mt-auto w-full">
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className={`flex items-center justify-center px-6 py-3 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200 ${
                      isGenerating ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {isGenerating ? 'Atualizando...' : 'Atualizar Check-List'}
                  </button>
                  <button
                    type="button"
                    onClick={() => generateReport()}
                    className="flex items-center justify-center px-6 py-3 bg-green-500 text-white rounded-lg shadow hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400 transition duration-200"
                  >
                    <FaFilePdf className="mr-2" /> Gerar Relatório PDF
                  </button>
                </div>
              )}

              {filteredReservations.length > 0 && (
                <div className="mt-12 w-full">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                    Distribuição de Presença
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="w-full flex justify-center">
                      <div className="w-full max-w-lg h-80">
                        <Pie
                          data={{
                            labels: Object.keys(
                              filteredReservations.reduce((acc, curr) => {
                                const status = curr.presenceStatus || 'Não Informado';
                                acc[status] = (acc[status] || 0) + 1;
                                return acc;
                              }, {} as Record<string, number>)
                            ),
                            datasets: [
                              {
                                data: Object.values(
                                  filteredReservations.reduce((acc, curr) => {
                                    const status = curr.presenceStatus || 'Não Informado';
                                    acc[status] = (acc[status] || 0) + 1;
                                    return acc;
                                  }, {} as Record<string, number>)
                                ),
                                backgroundColor: [
                                  '#4CAF50',
                                  '#F44336',
                                  '#FFC107',
                                  '#2196F3',
                                  '#9C27B0',
                                ],
                                hoverBackgroundColor: [
                                  '#66BB6A',
                                  '#E57373',
                                  '#FFB300',
                                  '#42A5F5',
                                  '#BA68C8',
                                ],
                              },
                            ],
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                position: 'bottom' as const,
                              },
                              title: {
                                display: true,
                                text: 'Status de Presença',
                              },
                            },
                          }}
                        />
                      </div>
                    </div>

                    <div className="w-full flex justify-center">
                      <div className="w-full max-w-lg h-80">
                        <Bar
                          data={categoryChartDataInterface}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                display: false,
                              },
                              title: {
                                display: true,
                                text: 'Distribuição de Categorias',
                              },
                            },
                            scales: {
                              y: {
                                beginAtZero: true,
                                ticks: {
                                  precision: 0,
                                },
                              },
                            },
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>
          )}
        </main>

        <Transition appear show={isLogModalOpen} as={Fragment}>
          <Dialog as="div" className="relative z-50" onClose={closeLogModal}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black bg-opacity-30" />
            </Transition.Child>

            <div className="fixed inset-0 overflow-y-auto">
              <div className="flex items-center justify-center min-h-full p-4 text-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-lg bg-white p-6 text-left align-middle shadow-xl transition-all">
                    <div className="flex justify-between items-center mb-6">
                      <Dialog.Title as="h3" className="text-2xl font-semibold text-gray-800">
                        Log de Checklists Gerados
                      </Dialog.Title>
                      <button
                        onClick={closeLogModal}
                        className="text-gray-500 hover:text-gray-700 focus:outline-none"
                      >
                        <FaTimes size={20} />
                      </button>
                    </div>

                    {checklistLogs.length === 0 ? (
                      <p className="text-gray-600">Nenhum check-list foi gerado ainda.</p>
                    ) : (
                      <div>
                        <div className="overflow-x-auto mb-6">
                          <table className="min-w-full bg-white border rounded-lg shadow">
                            <thead>
                              <tr className="bg-gray-50">
                                <th className="px-6 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                                  Data
                                </th>
                                <th className="px-6 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                                  Gerado Em
                                </th>
                                <th className="px-6 py-3 border-b border-gray-200 text-center text-sm font-semibold text-gray-700 uppercase tracking-wider">
                                  Ação
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {checklistLogs.map((log) => (
                                <tr
                                  key={log.id}
                                  className="hover:bg-gray-100 transition duration-200"
                                >
                                  <td className="px-6 py-4 border-b border-gray-200">
                                    {formatDate(log.date)}
                                  </td>
                                  <td className="px-6 py-4 border-b border-gray-200">
                                    {log.generatedAt}
                                  </td>
                                  <td className="px-6 py-4 border-b border-gray-200 text-center">
                                    <button
                                      onClick={() => {
                                        const logDate = new Date(log.date);
                                        setSelectedDate(logDate);
                                        generateReport();
                                      }}
                                      className="flex items-center justify-center text-blue-600 hover:text-blue-800 transition duration-200"
                                    >
                                      <FaDownload className="mr-1" /> Baixar PDF
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="bg-blue-50 p-6 rounded-lg shadow-lg">
                          <h3 className="text-xl font-semibold text-blue-700 mb-4">Estatísticas</h3>
                          <p className="text-gray-700 mb-2">
                            Total de Checklists Gerados: {checklistLogs.length}
                          </p>
                          <p className="text-gray-700">
                            Último Check-List Gerado: {checklistLogs[0]?.generatedAt}
                          </p>
                        </div>
                      </div>
                    )}
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>
      </div>
    </div>
  );
};

export default CheckPage;
