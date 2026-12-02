// src/app/relatorios/page.tsx
"use client";

import { API_BASE_URL } from "@/utils/apiBaseUrl";
import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, PieChart, UserSearch, Calendar, BarChart2, Download, Users, CheckCircle2, XCircle, ClipboardList, Search as SearchIcon, Loader2 } from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

// --- Type Definitions ---
type ClinicReport = {
  clinic: string;
  total: number;
  presentes: number;
  ausentes: number;
};

type GlobalReport = {
  totalPacientes: number;
  pacientesDoDia: number;
  totalAtendimentos: number;
  presentCount: number;
  absentCount: number;
  presentPercent: number;
  absentPercent: number;
  clinics: ClinicReport[];
};

type IndividualConsultation = {
    data: string;
    clinica: string;
    responsavel: string;
    status: 'present' | 'absent';
    procedimentos: string[];
}

type IndividualPatientReport = {
    nome: string;
    cpf: string;
    matricula: string | null;
    total_consultas: number;
    taxa_presenca: string;
    consultas: IndividualConsultation[];
}

type ReportType = 'general' | 'individual' | '';

// ✅ TIPOS ADICIONADOS PARA OS COMPONENTES AUXILIARES
type ReportTypeCardProps = {
  icon: React.ElementType;
  title: string;
  description: string;
  onClick: () => void;
  color: 'blue' | 'emerald';
};

type BackButtonProps = {
  onClick: () => void;
};

type KpiCardProps = {
  icon: React.ElementType;
  title: string;
  value: string | number;
  color: 'blue' | 'indigo' | 'emerald' | 'red';
  size?: 'large' | 'small';
};

type DateInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};


// --- Main Page Component ---
export default function RelatorioPage() {
  const [reportType, setReportType] = useState<ReportType>('');
  
  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      <AnimatePresence mode="wait">
        {!reportType ? (
          <motion.div key="selection" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <SelectionScreen setReportType={setReportType} />
          </motion.div>
        ) : reportType === 'general' ? (
          <motion.div key="general" initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }}>
            <GeneralReport goBack={() => setReportType('')} />
          </motion.div>
        ) : (
          <motion.div key="individual" initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }}>
            <IndividualReport goBack={() => setReportType('')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Screen Components ---
const SelectionScreen = ({ setReportType }: { setReportType: (type: ReportType) => void }) => (
  <div className="max-w-3xl mx-auto text-center space-y-10 mt-16">
    <div className="space-y-2">
      <h1 className="text-4xl md:text-5xl font-bold text-slate-800">Central de Relatórios</h1>
      <p className="text-lg text-slate-500">Escolha o tipo de relatório que deseja gerar.</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <ReportTypeCard
        icon={PieChart}
        title="Relatório Geral"
        description="Visão consolidada do desempenho de todas as clínicas."
        onClick={() => setReportType('general')}
        color="blue"
      />
      <ReportTypeCard
        icon={UserSearch}
        title="Relatório Individual"
        description="Dados detalhados e histórico por paciente."
        onClick={() => setReportType('individual')}
        color="emerald"
      />
    </div>
  </div>
);

const GeneralReport = ({ goBack }: { goBack: () => void }) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [report, setReport] = useState<ClinicReport[]>([]);
  const [globalKpis, setGlobalKpis] = useState<GlobalReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generatePDF = () => {
    if (!globalKpis || report.length === 0) return;
    const doc = new jsPDF("landscape");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(40, 53, 147);
    doc.text("Relatório Clínico Geral", 14, 22);
    doc.setFontSize(12);
    doc.setTextColor(51, 65, 85);
    doc.text(`Período de Análise: ${startDate} a ${endDate}`, 14, 30);

    autoTable(doc, {
      startY: 40,
      head: [['Clínica', 'Total de Atendimentos', 'Presentes', 'Ausentes', 'Taxa de Eficiência']],
      body: report.map(clinic => [
        clinic.clinic,
        clinic.total,
        clinic.presentes,
        clinic.ausentes,
        `${((clinic.presentes / clinic.total) * 100 || 0).toFixed(1)}%`
      ]),
      theme: 'grid',
      headStyles: { fillColor: [29, 78, 216] },
    });

    doc.save(`relatorio-geral-${startDate}-a-${endDate}.pdf`);
  };

  const fetchGlobalReport = async () => {
    if (!startDate || !endDate) {
        setError("Por favor, selecione as datas de início e fim.");
        return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/reports/global?start=${startDate}&end=${endDate}`);
      if (!response.ok) throw new Error("A resposta da rede não foi 'ok'");
      const data: GlobalReport = await response.json();
      
      // ✅ CORREÇÃO AQUI: Tipagem correta para `clinic` no map
      const clinicsData = data.clinics
        .map((clinic: ClinicReport) => ({
          clinic: clinic.clinic,
          total: clinic.total,
          presentes: clinic.presentes,
          ausentes: clinic.ausentes
        }))
        .sort((a: ClinicReport, b: ClinicReport) => a.clinic.localeCompare(b.clinic));
      setReport(clinicsData);
      setGlobalKpis(data);
    } catch (err) {
      setError("Erro ao carregar relatório. Verifique as datas e tente novamente.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <BackButton onClick={goBack} />
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Painel de Gestão Clínica</h1>
        <p className="text-lg text-slate-600">Análise consolidada de desempenho operacional.</p>
      </header>

      <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200/80">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <DateInput label="Data Inicial" value={startDate} onChange={setStartDate} />
          <DateInput label="Data Final" value={endDate} onChange={setEndDate} />
          <button
            onClick={fetchGlobalReport}
            disabled={!startDate || !endDate || loading}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Gerar Relatório'}
          </button>
        </div>
        {error && <p className="text-red-600 mt-4 text-center">{error}</p>}
      </div>

      {loading && <div className="text-center p-10"><Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto" /></div>}
      
      {globalKpis && report.length > 0 && (
        <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard icon={Users} title="Pacientes Únicos" value={globalKpis.pacientesDoDia} color="blue" />
                <KpiCard icon={ClipboardList} title="Total Atendimentos" value={globalKpis.totalAtendimentos} color="indigo" />
                <KpiCard icon={CheckCircle2} title="Taxa de Presença" value={`${globalKpis.presentPercent}%`} color="emerald" />
                <KpiCard icon={XCircle} title="Taxa de Ausência" value={`${globalKpis.absentPercent}%`} color="red" />
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200/80 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-2">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Presença vs. Ausência</h3>
                        <Chart
                            options={{ labels: ['Presentes', 'Ausentes'], colors: ['#10B981', '#EF4444'], dataLabels: { enabled: false }, legend: { position: 'bottom' }, plotOptions: { pie: { donut: { size: '65%' } } } }}
                            series={[globalKpis?.presentCount || 0, globalKpis?.absentCount || 0]}
                            type="donut" width="100%"
                        />
                    </div>
                    <div className="lg:col-span-3">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Atendimentos por Clínica</h3>
                        <Chart
                            options={{ xaxis: { categories: report.map(r => r.clinic) }, plotOptions: { bar: { borderRadius: 4, horizontal: true } }, colors: ['#3B82F6'], grid: { strokeDashArray: 4, xaxis: { lines: { show: true } }, yaxis: { lines: { show: false } } } }}
                            series={[{ name: 'Atendimentos', data: report.map(r => r.total) }]}
                            type="bar" height="350"
                        />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-slate-800">Desempenho Detalhado</h3>
                        <button onClick={generatePDF} className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 flex items-center gap-2 text-sm font-semibold"><Download size={16}/>Exportar PDF</button>
                    </div>
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full">
                            <thead className="bg-slate-100">
                                <tr>
                                    {['Clínica', 'Atendimentos', 'Presentes', 'Ausentes', 'Eficiência'].map(h => <th key={h} className="p-3 text-left text-sm font-semibold text-slate-600">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {report.map((item) => (
                                <tr key={item.clinic} className="hover:bg-slate-50">
                                    <td className="p-3 font-medium text-slate-800">{item.clinic}</td>
                                    <td className="p-3 text-slate-600">{item.total}</td>
                                    <td className="p-3 text-emerald-600 font-semibold">{item.presentes}</td>
                                    <td className="p-3 text-red-600 font-semibold">{item.ausentes}</td>
                                    <td className="p-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-full h-2 bg-slate-200 rounded-full"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${(item.presentes / item.total) * 100 || 0}%` }}/></div>
                                            <span className="text-sm font-medium text-slate-700">{((item.presentes / item.total) * 100 || 0).toFixed(1)}%</span>
                                        </div>
                                    </td>
                                </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </motion.div>
      )}
    </div>
  );
};

const IndividualReport = ({ goBack }: { goBack: () => void }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reportData, setReportData] = useState<IndividualPatientReport[]>([]);

  const generatePDF = (patient: IndividualPatientReport) => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`Relatório Individual - ${patient.nome}`, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text(`CPF: ${patient.cpf}`, 14, 30);
    doc.text(`Matrícula: ${patient.matricula || 'N/A'}`, 14, 36);
    doc.text(`Total de Consultas: ${patient.total_consultas}`, 14, 42);
    doc.text(`Taxa de Presença: ${patient.taxa_presenca}`, 14, 48);

    autoTable(doc, {
      startY: 55,
      head: [['Data', 'Clínica', 'Responsável', 'Status', 'Procedimentos']],
      body: patient.consultas.map((c) => [c.data, c.clinica, c.responsavel, c.status === 'present' ? 'Presente' : 'Ausente', c.procedimentos.join(', ')]),
      theme: 'grid',
      headStyles: { fillColor: [29, 78, 216] },
    });

    doc.save(`relatorio-${patient.cpf}.pdf`);
  };

  const handleSearch = async () => {
    if (!searchTerm) return;
    setLoading(true);
    setError("");
    setReportData([]);
    try {
      const isMatricula = /^\d+$/.test(searchTerm);
      const param = isMatricula ? 'matricula' : 'nome';
      const response = await fetch(`${API_BASE_URL}/api/reports/individual?${param}=${encodeURIComponent(searchTerm)}`);
      if (!response.ok) throw new Error("Erro na busca do paciente.");
      const data = await response.json();
      if (data.length === 0) {
        setError("Nenhum paciente encontrado com o termo fornecido.");
      }
      setReportData(data);
    } catch (err) {
      setError("Erro ao buscar paciente. Verifique os dados e tente novamente.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <BackButton onClick={goBack} />
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Relatório Individual</h1>
        <p className="text-lg text-slate-600">Busque por um paciente para ver seu histórico detalhado de atendimentos.</p>
      </header>

      <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200/80">
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Digite o nome completo ou número de matrícula"
            className="flex-1 p-3.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
          />
          <button
            onClick={handleSearch}
            disabled={!searchTerm || loading}
            className="px-6 py-3.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 font-semibold"
          >
            {loading ? <Loader2 className="animate-spin" /> : <SearchIcon size={20} />}
            <span>Buscar</span>
          </button>
        </div>
      </div>
      
      {loading && <div className="text-center p-10"><Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto" /></div>}
      {error && <div className="bg-yellow-100 text-yellow-800 p-4 rounded-lg text-center">{error}</div>}

      <div className="space-y-6">
        {reportData.map((patient) => (
          <motion.div key={patient.cpf} initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}}>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200/80">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 pb-6 border-b">
                    <div>
                        <h3 className="text-2xl font-bold text-slate-800">{patient.nome}</h3>
                        <p className="text-slate-500">CPF: {patient.cpf} | Matrícula: {patient.matricula || 'N/A'}</p>
                    </div>
                    <button onClick={() => generatePDF(patient)} className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 flex items-center gap-2 text-sm font-semibold shrink-0"><Download size={16}/>Exportar PDF</button>
                </div>
                <div className="grid grid-cols-2 gap-6 mb-6">
                    <KpiCard icon={ClipboardList} title="Total de Consultas" value={patient.total_consultas} color="blue" size="small" />
                    <KpiCard icon={CheckCircle2} title="Taxa de Presença" value={patient.taxa_presenca} color="emerald" size="small" />
                </div>
                <h4 className="text-lg font-semibold mb-4 text-slate-800">Histórico de Atendimentos</h4>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full">
                        <thead className="bg-slate-100"><tr className="text-left">{['Data', 'Clínica', 'Responsável', 'Status', 'Procedimentos'].map(h => <th key={h} className="p-3 text-sm font-semibold text-slate-600">{h}</th>)}</tr></thead>
                        <tbody className="divide-y divide-gray-200">
                            {patient.consultas.map((c: IndividualConsultation, idx: number) => (
                            <tr key={idx} className="hover:bg-slate-50">
                                <td className="p-3 text-sm text-slate-600 whitespace-nowrap">{c.data}</td>
                                <td className="p-3 text-sm text-slate-800 font-medium">{c.clinica}</td>
                                <td className="p-3 text-sm text-slate-600">{c.responsavel}</td>
                                <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${c.status === 'present' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>{c.status === 'present' ? 'Presente' : 'Ausente'}</span></td>
                                <td className="p-3 text-sm text-slate-600">{c.procedimentos.join(', ')}</td>
                            </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- Helper & UI Components ---
// ✅ CORREÇÃO AQUI: Adicionado o tipo `ReportTypeCardProps`
const ReportTypeCard = ({ icon: Icon, title, description, onClick, color }: ReportTypeCardProps) => (
  <button onClick={onClick} className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 text-center group">
    <div className="space-y-4">
      <div className={`mx-auto p-5 rounded-full w-max transition-colors duration-300 ${color === 'blue' ? 'bg-blue-100 group-hover:bg-blue-200' : 'bg-emerald-100 group-hover:bg-emerald-200'}`}>
        <Icon className={`w-12 h-12 transition-colors duration-300 ${color === 'blue' ? 'text-blue-600' : 'text-emerald-600'}`} strokeWidth={2} />
      </div>
      <h3 className="text-xl font-semibold text-slate-800">{title}</h3>
      <p className="text-slate-500">{description}</p>
    </div>
  </button>
);

// ✅ CORREÇÃO AQUI: Adicionado o tipo `BackButtonProps`
const BackButton = ({ onClick }: BackButtonProps) => (
    <button onClick={onClick} className="mb-8 text-blue-600 hover:text-blue-800 flex items-center gap-2 font-semibold">
        <ArrowLeft className="w-5 h-5" /> Voltar
    </button>
);

// ✅ CORREÇÃO AQUI: Adicionado o tipo `KpiCardProps`
const KpiCard = ({ icon: Icon, title, value, color, size = 'large' }: KpiCardProps) => {
    const colors = {
        blue: 'bg-blue-100 text-blue-600',
        indigo: 'bg-indigo-100 text-indigo-600',
        emerald: 'bg-emerald-100 text-emerald-600',
        red: 'bg-red-100 text-red-600',
    };
    return (
        <div className={`bg-white p-5 rounded-xl shadow-md border border-slate-200/50 ${size === 'small' ? 'text-center' : ''}`}>
            <div className={`flex items-center gap-4 ${size === 'small' ? 'flex-col' : ''}`}>
                <div className={`p-3 rounded-lg ${colors[color]}`}><Icon className="h-6 w-6" strokeWidth={2.5}/></div>
                <div>
                    <p className="text-sm text-slate-500 font-medium">{title}</p>
                    <p className={`font-bold ${size === 'small' ? 'text-2xl' : 'text-3xl'} ${colors[color].split(' ')[1]}`}>{value}</p>
                </div>
            </div>
        </div>
    );
};

// ✅ CORREÇÃO AQUI: Adicionado o tipo `DateInputProps`
const DateInput = ({ label, value, onChange }: DateInputProps) => (
    <div className="space-y-2">
        <label className="text-sm font-medium flex items-center gap-2 text-slate-700"><Calendar size={16}/> {label}</label>
        <input
            type="date" value={value} onChange={(e) => onChange(e.target.value)}
            className="w-full p-3 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
        />
    </div>
);
