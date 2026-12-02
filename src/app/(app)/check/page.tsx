/*
 * =================================================================
 * src/app/(app)/check/page.tsx (Versão Atualizada)
 * =================================================================
 * Código ajustado para implementar filtro de data por período (início e fim)
 * em vez de um único dia.
 * Correção de erro de tipagem no componente DatePicker.
 */
"use client";

import { API_BASE_URL } from "@/utils/apiBaseUrl";
import React, { useState, useEffect, useMemo } from 'react';
import axios, { AxiosInstance } from 'axios';
import DatePicker, { registerLocale } from 'react-datepicker';
import type { Locale } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import { useForm } from 'react-hook-form';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { FiChevronUp, FiChevronDown, FiFileText, FiCheckSquare, FiSearch, FiCalendar, FiBarChart2, FiPieChart, FiAlertCircle, FiUsers, FiInfo, FiFilter, FiX } from 'react-icons/fi';
import { toast, ToastContainer, ToastOptions } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, ChartOptions,
} from 'chart.js';
import ReactPaginate from 'react-paginate';

// Register Chart.js components and the date picker locale
Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);
registerLocale('pt-BR', ptBR as Locale);


const localDayRange = (startDate: Date, endDate: Date) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

// --- API Configuration ---
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  withCredentials: true,
});

// --- Type Definitions ---
interface Vinculo {
  id: string;
  alunoNome: string;
  pacienteNome: string;
  dataSolicitada: string;
  start: string;
  periodo?: string;
  category?: string;
  horarioSolicitado?: string;
  presenceStatus?: 'PRESENTE' | 'FALTOU' | 'FJ';
  check?: 'SIM' | 'NAO';
}

type SortDirection = 'ascending' | 'descending';

type SortConfig = {
  key: keyof Vinculo;
  direction: SortDirection;
};

const DEFAULT_SORT: SortConfig = { key: 'alunoNome', direction: 'ascending' };

const patientRegistrationNumber = (name: string) => {
  const match = name?.match(/\(\s*(\d+)(?:\s*\/\s*\d{4})?\s*\)\s*$/);
  return match ? Number(match[1]) : undefined;
};

type FormData = {
  [key: string]: boolean;
};


// --- Main Component ---
const CheckPage: React.FC = () => {
  // --- State Management ---
  const [reservations, setReservations] = useState<Vinculo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState<boolean>(false);

  // Filters
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoriaFilter, setCategoriaFilter] = useState<string>('');
  const [periodoFilter, setPeriodoFilter] = useState<string>('');

  // Table state
  const [sortConfig, setSortConfig] = useState<SortConfig>(DEFAULT_SORT);
  const registrationSort = sortConfig.key === 'pacienteNome' ? sortConfig.direction : '';
  const [currentPage, setCurrentPage] = useState<number>(0);
  const itemsPerPage = 10;

  const { register, handleSubmit, reset, watch, setValue } = useForm<FormData>();
  const watchedIds = watch();

  // --- Data Fetching ---
  useEffect(() => {
    const fetchReservations = async () => {
      if (!startDate || !endDate) {
        setReservations([]);
        return;
      }

      setIsLoading(true);
      
      const { start: startOfPeriod, end: endOfPeriod } = localDayRange(startDate, endDate);

      try {
        const response = await api.get<Vinculo[]>('/api/events', {
            params: {
                start: startOfPeriod.toISOString(),
                end: endOfPeriod.toISOString(),
            }
        });
        const formattedData = response.data.map(item => ({ ...item, check: item.check || 'NAO' }));
        setReservations(formattedData);
      } catch (error: any) {
        console.error('Erro ao buscar reservas:', error);
        toast.error(error.response?.data?.detail || 'Falha ao carregar dados do servidor.', { theme: 'colored' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservations();
  }, [startDate, endDate]);

  // --- Memoized Data Processing ---
  const filteredReservations = useMemo(() => {
    return reservations.filter(r =>
      (!categoriaFilter || r.category?.toLowerCase() === categoriaFilter.toLowerCase()) &&
      (!periodoFilter || r.periodo?.toLowerCase() === periodoFilter.toLowerCase())
    );
  }, [reservations, categoriaFilter, periodoFilter]);

  const searchedReservations = useMemo(() => {
    if (!searchTerm) return filteredReservations;
    const lowercasedTerm = searchTerm.toLowerCase();
    return filteredReservations.filter(r =>
      r.alunoNome.toLowerCase().includes(lowercasedTerm) ||
      r.pacienteNome.toLowerCase().includes(lowercasedTerm) ||
      r.category?.toLowerCase().includes(lowercasedTerm)
    );
  }, [filteredReservations, searchTerm]);

  const sortedReservations = useMemo(() => {
    const { key, direction } = sortConfig;
    const multiplier = direction === 'ascending' ? 1 : -1;
    return [...searchedReservations].sort((a, b) => {
      if (key === 'pacienteNome') {
        const aNumber = patientRegistrationNumber(a.pacienteNome);
        const bNumber = patientRegistrationNumber(b.pacienteNome);
        if (aNumber === undefined || bNumber === undefined) {
          return Number(aNumber === undefined) - Number(bNumber === undefined);
        }
        return (aNumber - bNumber) * multiplier;
      }
      const aValue = a[key] || '';
      const bValue = b[key] || '';
      if (aValue < bValue) return -multiplier;
      if (aValue > bValue) return multiplier;
      return 0;
    });
  }, [searchedReservations, sortConfig]);

  useEffect(() => {
    setCurrentPage(0);
  }, [categoriaFilter, periodoFilter, searchTerm, startDate, endDate]);

  // --- Event Handlers ---
  const applySort = (sort: SortConfig) => {
    setSortConfig(sort);
    setCurrentPage(0);
  };

  const handleSort = (key: keyof Vinculo) => {
    const direction = sortConfig.key === key && sortConfig.direction === 'ascending' ? 'descending' : 'ascending';
    applySort({ key, direction });
  };

  const handleRegistrationSort = (direction: SortDirection | '') => {
    applySort(direction ? { key: 'pacienteNome', direction } : DEFAULT_SORT);
  };

  const handleFormSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    const checkedIds = Object.keys(data).filter(key => data[key] && reservations.some(r => r.id === key));

    if (checkedIds.length === 0) {
      toast.warn('Nenhuma reserva selecionada para confirmação.', { theme: 'colored' });
      setIsSubmitting(false);
      return;
    }

    try {
      await Promise.all(checkedIds.map(id => api.put(`/api/events/${id}`, { check: 'SIM' })));
      const updatedReservations = reservations.map(r =>
        checkedIds.includes(r.id) ? { ...r, check: 'SIM' as const } : r
      );
      setReservations(updatedReservations);
      toast.success(`${checkedIds.length} presenças confirmadas com sucesso!`, { theme: 'colored' });
      reset();
    } catch (error) {
      toast.error('Ocorreu um erro ao salvar as confirmações.', { theme: 'colored' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const generatePDFReport = () => {
    if (!startDate || !endDate || sortedReservations.length === 0) {
        toast.info('Não há dados para gerar o relatório para o período selecionado.');
        return;
    }
    const hasSelectedReservations = reservations.some(({ id }) => watchedIds[id]);
    const reportReservations = hasSelectedReservations
      ? sortedReservations.filter(({ id }) => watchedIds[id])
      : sortedReservations;
    if (reportReservations.length === 0) {
      toast.info('Nenhuma reserva selecionada corresponde aos filtros aplicados.');
      return;
    }
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('Relatório de Presenças', 14, 22);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');

    const dateText = startDate.getTime() === endDate.getTime()
        ? `Data: ${startDate.toLocaleDateString('pt-BR')}`
        : `Período: ${startDate.toLocaleDateString('pt-BR')} a ${endDate.toLocaleDateString('pt-BR')}`;
    doc.text(dateText, 14, 30);

    (doc as any).autoTable({
      head: [['Aluno', 'Paciente', 'Categoria', 'Período', 'Horário', 'Presença', 'Status']],
      body: reportReservations.map(r => [
        r.alunoNome, r.pacienteNome, r.category || '-', r.periodo || '-',
        r.horarioSolicitado || '-', r.presenceStatus || '-', r.check === 'SIM' ? 'Confirmado' : 'Pendente'
      ]),
      startY: 38, theme: 'grid',
      headStyles: { fillColor: [22, 163, 74], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 2 },
      alternateRowStyles: { fillColor: [240, 240, 240] }
    });
    doc.save(`relatorio_presenca_${Date.now()}.pdf`);
    toast.success('Relatório em PDF gerado com sucesso!');
  };

  // --- Derived State for UI ---
  const pageCount = Math.ceil(sortedReservations.length / itemsPerPage);
  const paginatedData = sortedReservations.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);
  const stats = useMemo(() => ({
    total: filteredReservations.length,
    completed: filteredReservations.filter(r => r.check === 'SIM').length,
    pending: filteredReservations.filter(r => r.check !== 'SIM').length
  }), [filteredReservations]);

  const chartData = useMemo(() => {
    const categories = Array.from(new Set(filteredReservations.map(r => r.category))).filter(Boolean) as string[];
    return {
        pie: {
          labels: ['Confirmados', 'Pendentes'],
          datasets: [{
            data: [stats.completed, stats.pending],
            backgroundColor: ['#10B981', '#F97316'],
            borderColor: '#F9FAFB', borderWidth: 2,
            hoverBackgroundColor: ['#059669', '#EA580C']
          }]
        },
        bar: {
          labels: categories,
          datasets: [{
            label: 'Nº de Reservas',
            data: categories.map(cat =>
              filteredReservations.filter(r => r.category === cat).length
            ),
            backgroundColor: '#3B82F6', borderRadius: 4,
            hoverBackgroundColor: '#2563EB'
          }]
        }
    }
  }, [stats, filteredReservations]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    sortedReservations.forEach(({ id }) => setValue(id, checked, { shouldDirty: true }));
  };
  
  const handleClearSelection = () => {
    reset();
  };

  const isAllSelected = sortedReservations.length > 0 && sortedReservations.every(({ id }) => watchedIds[id]);
  const isPartiallySelected = !isAllSelected && sortedReservations.some(({ id }) => watchedIds[id]);

  // --- Helper Functions ---
  const getStatusStyle = (status?: string) => {
    switch (status?.toUpperCase()) {
      case 'PRESENTE': return 'bg-emerald-100 text-emerald-800';
      case 'FALTOU': return 'bg-red-100 text-red-800';
      case 'FJ': return 'bg-amber-100 text-amber-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const toastOptions: ToastOptions = {
    position: "top-right", autoClose: 5000, hideProgressBar: false,
    closeOnClick: true, pauseOnHover: true, draggable: true,
  };

  // --- Render ---
  return (
    <>
      <ToastContainer {...toastOptions} />
      <div className="flex flex-col lg:flex-row lg:items-start gap-8">
        <aside className="hidden lg:block w-80 flex-shrink-0 sticky top-6">
          <FilterPanel
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            categoriaFilter={categoriaFilter}
            setCategoriaFilter={setCategoriaFilter}
            periodoFilter={periodoFilter}
            setPeriodoFilter={setPeriodoFilter}
            registrationSort={registrationSort}
            onRegistrationSortChange={handleRegistrationSort}
            setIsFilterModalOpen={setIsFilterModalOpen}
          />
        </aside>

        {isFilterModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center lg:hidden" onClick={() => setIsFilterModalOpen(false)}>
            <div className="m-4 max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
              <FilterPanel
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                categoriaFilter={categoriaFilter}
                setCategoriaFilter={setCategoriaFilter}
                periodoFilter={periodoFilter}
                setPeriodoFilter={setPeriodoFilter}
                registrationSort={registrationSort}
                onRegistrationSortChange={handleRegistrationSort}
                setIsFilterModalOpen={setIsFilterModalOpen}
              />
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">Controle de Presenças</h1>
              <p className="mt-2 text-base sm:text-lg text-slate-600">Gerencie, confirme e analise as presenças dos alunos.</p>
            </div>
            <button onClick={() => setIsFilterModalOpen(true)} className="lg:hidden p-2 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center gap-2">
              <FiFilter size={20} />
              <span className="font-semibold">Filtros</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
            <StatCard icon={<FiUsers />} title="Total de Reservas" value={stats.total} color="blue" />
            <StatCard icon={<FiCheckSquare />} title="Confirmados" value={stats.completed} color="emerald" />
            <StatCard icon={<FiAlertCircle />} title="Pendentes" value={stats.pending} color="amber" />
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[1024px]">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="w-12 px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          aria-label="Selecionar reservas de todas as páginas"
                          onChange={handleSelectAll}
                          checked={isAllSelected}
                          disabled={isLoading || sortedReservations.length === 0}
                          ref={(input) => { if (input) input.indeterminate = isPartiallySelected; }}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                      </th>
                      <TableHeader title="Aluno" sortKey="alunoNome" sortConfig={sortConfig} onSort={handleSort} />
                      <TableHeader title="Paciente" sortKey="pacienteNome" sortConfig={sortConfig} onSort={handleSort} />
                      <TableHeader title="Categoria" sortKey="category" sortConfig={sortConfig} onSort={handleSort} />
                      <TableHeader title="Período" sortKey="periodo" sortConfig={sortConfig} onSort={handleSort} />
                      <TableHeader title="Horário" sortKey="horarioSolicitado" sortConfig={sortConfig} onSort={handleSort} />
                      <TableHeader title="Presença" sortKey="presenceStatus" sortConfig={sortConfig} onSort={handleSort} />
                      <TableHeader title="Status" sortKey="check" sortConfig={sortConfig} onSort={handleSort} />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {isLoading ? (
                      Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                    ) : paginatedData.length > 0 ? (
                      paginatedData.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors duration-200">
                          <td className="px-4 py-3"><input type="checkbox" aria-label={`Selecionar reserva de ${item.pacienteNome}`} {...register(item.id)} className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" /></td>
                          <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{item.alunoNome}</td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{item.pacienteNome}</td>
                          <td className="px-4 py-3 whitespace-nowrap"><span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold">{item.category}</span></td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{item.periodo}</td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{item.horarioSolicitado}</td>
                          <td className="px-4 py-3 whitespace-nowrap"><span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusStyle(item.presenceStatus)}`}>{item.presenceStatus || 'N/A'}</span></td>
                          <td className="px-4 py-3 whitespace-nowrap"><span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${item.check === 'SIM' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{item.check === 'SIM' ? 'Confirmado' : 'Pendente'}</span></td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="py-16">
                          <EmptyState message={!startDate || !endDate ? "Por favor, selecione um período para começar." : "Nenhuma reserva encontrada para os filtros aplicados."} />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap justify-between items-center px-4 py-3 border-t border-slate-200 gap-4">
                {pageCount > 1 ? (
                  <ReactPaginate
                    pageCount={pageCount}
                    onPageChange={(page: { selected: number }) => setCurrentPage(page.selected)}
                    forcePage={currentPage}
                    containerClassName="flex items-center gap-1"
                    pageClassName="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 text-sm font-medium text-slate-600 transition-colors"
                    activeClassName="bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    previousLabel={<span className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100">&lt;</span>}
                    nextLabel={<span className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100">&gt;</span>}
                    breakLabel={<span className="px-2">...</span>}
                    disabledClassName="opacity-50 cursor-not-allowed"
                  />
                ) : <div />}
                <div className="flex gap-3 w-full sm:w-auto">
                  <button type="button" onClick={generatePDFReport} className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 text-sm font-semibold text-slate-700 transition-all duration-200 shadow-sm"><FiFileText /> Exportar PDF</button>
                  <button type="button" onClick={handleClearSelection} className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 text-sm font-semibold transition-all duration-200 shadow-sm"><FiX /> Limpar Seleção</button>
                  <button type="submit" disabled={isSubmitting} className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-sm font-semibold transition-all duration-200 shadow-sm shadow-emerald-200"><FiCheckSquare /> {isSubmitting ? 'Salvando...' : 'Confirmar Presença'}</button>
                </div>
              </div>
            </div>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center"><FiPieChart className="mr-2 text-slate-500" />Status de Confirmação</h3>
              <div className="h-64 flex items-center justify-center">{filteredReservations.length > 0 ? <Pie data={chartData.pie} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} /> : <EmptyState message="Sem dados para o gráfico" />}</div>
            </div>
            <div className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center"><FiBarChart2 className="mr-2 text-slate-500" />Reservas por Categoria</h3>
              <div className="h-64 flex items-center justify-center">{filteredReservations.length > 0 ? <Bar data={chartData.bar} options={{ responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true }, x: { grid: { display: false } } }, plugins: { legend: { display: false } } } as ChartOptions<'bar'>} /> : <EmptyState message="Sem dados para o gráfico" />}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// --- Sub-components ---
const FilterPanel: React.FC<{
  startDate: Date | null;
  setStartDate: (date: Date | null) => void;
  endDate: Date | null;
  setEndDate: (date: Date | null) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  categoriaFilter: string;
  setCategoriaFilter: (filter: string) => void;
  periodoFilter: string;
  setPeriodoFilter: (filter: string) => void;
  registrationSort: SortDirection | '';
  onRegistrationSortChange: (direction: SortDirection | '') => void;
  setIsFilterModalOpen: (isOpen: boolean) => void;
}> = ({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  searchTerm,
  setSearchTerm,
  categoriaFilter,
  setCategoriaFilter,
  periodoFilter,
  setPeriodoFilter,
  registrationSort,
  onRegistrationSortChange,
  setIsFilterModalOpen
}) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold text-slate-800 flex items-center"><FiFilter className="mr-2" />Filtros</h2>
      <button type="button" aria-label="Fechar filtros" onClick={() => setIsFilterModalOpen(false)} className="lg:hidden p-1 rounded-full hover:bg-slate-100">
        <FiX size={20} />
      </button>
    </div>
    <div className="grid grid-cols-2 gap-2">
        <div className="relative">
            <label htmlFor="start-date-picker" className="block text-sm font-medium text-slate-700 mb-1">Data Início</label>
            <FiCalendar className="absolute left-3 top-9 text-slate-400 z-10" />
            <DatePicker id="start-date-picker" selected={startDate} onChange={(date: Date | null) => setStartDate(date)} dateFormat="dd/MM/yyyy" locale="pt-BR" className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow duration-200" placeholderText="Início" selectsStart startDate={startDate || undefined} endDate={endDate || undefined} />
        </div>
        <div className="relative">
            <label htmlFor="end-date-picker" className="block text-sm font-medium text-slate-700 mb-1">Data Fim</label>
            <FiCalendar className="absolute left-3 top-9 text-slate-400 z-10" />
            <DatePicker id="end-date-picker" selected={endDate} onChange={(date: Date | null) => setEndDate(date)} dateFormat="dd/MM/yyyy" locale="pt-BR" className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow duration-200" placeholderText="Fim" selectsEnd startDate={startDate || undefined} endDate={endDate || undefined} minDate={startDate || undefined} />
        </div>
    </div>
    <div className="relative">
      <label htmlFor="search-input" className="block text-sm font-medium text-slate-700 mb-1">Pesquisar</label>
      <FiSearch className="absolute left-3 top-9 text-slate-400" />
      <input id="search-input" type="text" placeholder="Aluno, paciente..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow duration-200" />
    </div>
    <div>
      <label htmlFor="category-filter" className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
      <select id="category-filter" value={categoriaFilter} onChange={(e) => setCategoriaFilter(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow duration-200">
        <option value="">Todas</option>
        {["ALTA TECNOLOGIA", "ALTA COMPLEXIDADE", "BUCOMAXILOFACIAL", "COI 1", "COI 2", "COI 2 t1", "COI 2 t2", "COI 3", "COI 3 T1", "COI 3 T2", "ODONTO HOSPITALAR RES", "CLÍNICA INFANTIL", "DIAGNÓSTICO BUCAL", "DENTÍSTICA", "ESTOMATOLOGIA", "ESTÉTICA BRANCA E VERMELHA", "ENDODONTIA", "GERIATRIA", "ODONTOPEDIATRIA", "ODONTO HOSPITALAR", "ORTODONTIA", "PACIENTES ESPECIAIS", "PERIODONTIA", "REABILITAÇÃO", "REABILITAÇÃO 9ºS", "RADIOLOGIA", "TRIAGEM"].map(cat => <option key={cat} value={cat}>{cat}</option>)}
      </select>
    </div>
    <div>
      <label htmlFor="period-filter" className="block text-sm font-medium text-slate-700 mb-1">Período</label>
      <select id="period-filter" value={periodoFilter} onChange={(e) => setPeriodoFilter(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow duration-200">
        <option value="">Todos</option>
        {['Matutino', 'Vespertino', 'Noturno'].map(p => <option key={p} value={p}>{p}</option>)}
      </select>
    </div>
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">Ordenar por matrícula</span>
      <select
        value={registrationSort}
        onChange={(e) => onRegistrationSortChange(e.target.value as SortDirection | '')}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 transition-shadow duration-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
      >
        <option value="">Padrão</option>
        <option value="ascending">Crescente</option>
        <option value="descending">Decrescente</option>
      </select>
    </label>
  </div>
);

interface StatCardProps { icon: React.ReactNode; title: string; value: number | string; color: 'blue' | 'emerald' | 'amber'; }
const StatCard: React.FC<StatCardProps> = ({ icon, title, value, color }) => {
  const colorClasses = { blue: 'text-blue-600 bg-blue-100', emerald: 'text-emerald-600 bg-emerald-100', amber: 'text-amber-600 bg-amber-100' };
  return (
    <div className="bg-white p-5 rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200 flex items-center gap-5">
      <div className={`p-3 rounded-full ${colorClasses[color]}`}>{React.cloneElement(icon as React.ReactElement, { size: 24 })}</div>
      <div>
        <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
        <p className="text-3xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
};

interface TableHeaderProps { title: string; sortKey: keyof Vinculo; sortConfig: SortConfig; onSort: (key: keyof Vinculo) => void; }
const TableHeader: React.FC<TableHeaderProps> = ({ title, sortKey, sortConfig, onSort }) => {
  const direction = sortConfig.key === sortKey ? sortConfig.direction : undefined;
  const Chevron = direction === 'ascending' ? FiChevronUp : FiChevronDown;

  return (
    <th scope="col" aria-sort={direction} className="text-left hover:bg-slate-100">
      <button type="button" onClick={() => onSort(sortKey)} className="flex w-full items-center gap-2 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
        <Chevron aria-hidden="true" className={direction ? 'text-emerald-600' : 'text-slate-300'} />
      </button>
    </th>
  );
};

const SkeletonRow = () => (
  <tr className="animate-pulse">
    <td className="px-4 py-3"><div className="h-5 w-5 bg-slate-200 rounded"></div></td>
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-3/4"></div></td>
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-3/4"></div></td>
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-1/4"></div></td>
    <td className="px-4 py-3"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
    <td className="px-4 py-3"><div className="h-6 bg-slate-200 rounded-full w-24"></div></td>
  </tr>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center justify-center text-center text-slate-500 p-8">
    <FiInfo size={32} className="mb-3 text-slate-400" />
    <p className="font-medium">{message}</p>
  </div>
);

export default CheckPage;
