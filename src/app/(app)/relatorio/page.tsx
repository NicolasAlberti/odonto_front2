// frontend/src/app/(app)/relatorio/page.tsx

"use client";
import { useState, useEffect } from "react";

type PatientResult = {
  id: string;
  nome: string;
  matricula: string;
};

type EventItem = {
  id: string;
  title: string;
  category?: string;
  alunoNome?: string;
  start?: string;
  end?: string;
};

type KPIs = {
  totalAtendimentos: number;
  clinics: string[];
  alunos: string[];
};

export default function RelatorioPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PatientResult[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientResult | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch search results
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setResults([]);
    setSelectedPatient(null);
    setEvents([]);
    setKpis(null);
    try {
      const res = await fetch(`http://10.95.40.75:8000/api/pacientes/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Erro ao buscar pacientes");
      const data: PatientResult[] = await res.json();
      setResults(data);
    } catch (err: any) {
      setError(err.message || "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  };

  // Fetch events and KPIs for selected patient
  const handleSelect = async (patient: PatientResult) => {
    setSelectedPatient(patient);
    setLoading(true);
    setError("");
    try {
      const [eventsRes, kpisRes] = await Promise.all([
        fetch(`http://10.95.40.75:8000/api/reports/events?matricula=${encodeURIComponent(patient.matricula)}`),
        fetch(`http://10.95.40.75:8000/api/reports/kpis?matricula=${encodeURIComponent(patient.matricula)}`)
      ]);
      if (!eventsRes.ok) throw new Error("Erro ao buscar eventos");
      if (!kpisRes.ok) throw new Error("Erro ao buscar KPIs");
      const eventsData: EventItem[] = await eventsRes.json();
      const kpisData: KPIs = await kpisRes.json();
      setEvents(eventsData);
      setKpis(kpisData);
    } catch (err: any) {
      setError(err.message || "Erro ao buscar dados do paciente");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setQuery("");
    setResults([]);
    setSelectedPatient(null);
    setEvents([]);
    setKpis(null);
    setError("");
  };

  return (
    <div className="min-h-screen bg-white p-8">
      {/* Search Section */}
      {!selectedPatient && (
        <div className="w-full max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-12 border border-gray-200">
          <h1 className="text-5xl font-bold text-center text-gray-800 mb-10">
            Relatório de Pacientes
          </h1>
          <form onSubmit={handleSearchSubmit} className="flex flex-col space-y-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Digite o nome, CPF ou matrícula..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full px-12 py-5 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-300 text-xl transition"
              />
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
                width="24" height="24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition disabled:opacity-50 text-xl font-semibold"
            >
              {loading ? "Buscando..." : "Buscar"}
            </button>
          </form>
          {error && <p className="mt-6 text-center text-red-600 font-semibold">{error}</p>}
        </div>
      )}

      {/* Search Results */}
      {!selectedPatient && results.length > 0 && (
        <div className="max-w-3xl mx-auto mt-10 bg-white shadow-md rounded-xl p-6 border border-gray-200">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Resultados da Busca:</h2>
          <ul className="space-y-4">
            {results.map((patient) => (
              <li
                key={patient.id}
                onClick={() => handleSelect(patient)}
                className="cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-blue-100 transition border border-gray-100"
              >
                <span className="text-2xl font-semibold text-gray-800">{patient.nome}</span>
                <p className="text-gray-600">Matrícula: {patient.matricula}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Patient Details */}
      {selectedPatient && (
        <div className="max-w-6xl mx-auto bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-3xl shadow-2xl mt-10 transition-all">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-4xl font-bold text-gray-800">Detalhes do Paciente</h2>
            <button onClick={handleReset} className="text-blue-600 hover:text-blue-800 font-semibold">
              Nova Busca
            </button>
          </div>

          {/* Patient Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="p-6 bg-gray-50 rounded-xl shadow-inner">
              <span className="block text-gray-500 font-semibold">Nome:</span>
              <p className="text-xl text-gray-800">{selectedPatient.nome}</p>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl shadow-inner">
              <span className="block text-gray-500 font-semibold">Matrícula:</span>
              <p className="text-xl text-gray-800">{selectedPatient.matricula}</p>
            </div>
          </div>

          {/* KPIs Section */}
          {kpis && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div className="p-6 bg-blue-100 rounded-xl shadow-lg transform transition hover:scale-105">
                <span className="block text-blue-600 font-semibold mb-2">Total de Atendimentos</span>
                <p className="text-4xl font-bold text-blue-700">{kpis.totalAtendimentos}</p>
              </div>
              <div className="p-6 bg-green-100 rounded-xl shadow-lg transform transition hover:scale-105">
                <span className="block text-green-600 font-semibold mb-2">Clínica(s)</span>
                {kpis.clinics.length === 0 ? (
                  <p className="text-lg text-gray-800">—</p>
                ) : (
                  <ul className="list-disc list-inside space-y-1">
                    {kpis.clinics.map((clinic, idx) => (
                      <li key={idx} className="text-lg text-gray-800">{clinic}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="p-6 bg-purple-100 rounded-xl shadow-lg transform transition hover:scale-105">
                <span className="block text-purple-600 font-semibold mb-2">Atendido por</span>
                {kpis.alunos.length === 0 ? (
                  <p className="text-lg text-gray-800">—</p>
                ) : (
                  <ul className="list-disc list-inside space-y-1">
                    {kpis.alunos.map((aluno, idx) => (
                      <li key={idx} className="text-lg text-gray-800">{aluno}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Events History */}
          {events.length > 0 && (
            <div>
              <h3 className="text-3xl font-semibold text-gray-800 mb-6">Histórico de Atendimentos</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 border-b">#</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 border-b">Clínica</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 border-b">Atendido por</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 border-b">Data/Horário</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {events.map((evt, index) => (
                      <tr key={evt.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">{index + 1}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{evt.category || "N/A"}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{evt.alunoNome || "N/A"}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {evt.start && evt.end
                            ? `${new Date(evt.start).toLocaleString()} - ${new Date(evt.end).toLocaleString()}`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {error && <p className="mt-4 text-center text-red-600 font-semibold">{error}</p>}
        </div>
      )}
    </div>
  );
}
