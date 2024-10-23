'use client';

import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, AreaChart, Area, CartesianGrid, Legend,
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F'];

const Dashboard = () => {
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [listaEspera, setListaEspera] = useState([]);
  const [vinculos, setVinculos] = useState([]); // Estado para armazenar os vínculos
  const [pendingSolicitations, setPendingSolicitations] = useState(0);
  const [activeVinculos, setActiveVinculos] = useState(0);
  const [totalListaEspera, setTotalListaEspera] = useState(0);
  const [totalSolicitations, setTotalSolicitations] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch data from Google Sheets API (SOLICITACAO_QRCODE, LISTA_DE_ESPERA, VINCULOS)
    const fetchData = async () => {
      setLoading(true);
      try {
        const solicitacoesResponse = await fetch('/api/googleSheets?tab=SOLICITACAO_QRCODE');
        const solicitacoesResult = await solicitacoesResponse.json();

        const listaEsperaResponse = await fetch('/api/googleSheets?tab=LISTA_DE_ESPERA');
        const listaEsperaResult = await listaEsperaResponse.json();

        const vinculosResponse = await fetch('/api/googleSheets?tab=VINCULOS');
        const vinculosResult = await vinculosResponse.json();

        // Set data for each sheet
        setSolicitacoes(solicitacoesResult);
        setListaEspera(listaEsperaResult);
        setVinculos(vinculosResult);

        // Compute KPIs
        setTotalSolicitations(solicitacoesResult.length); // Total de solicitações
        setPendingSolicitations(solicitacoesResult.filter(item => item[12] !== 'SIM').length); // Solicitations not marked as 'SIM'
        setTotalListaEspera(listaEsperaResult.length); // Total na lista de espera
        setActiveVinculos(vinculosResult.length); // Contabiliza os vínculos ativos
      } catch (error) {
        console.error('Error fetching data:', error);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const renderKPI = (title, value) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold text-gray-700">{title}</h3>
      <p className="text-3xl font-semibold text-blue-500 mt-2">{value}</p>
    </div>
  );

  const renderPieChart = (title, chartData) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold text-gray-700 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            fill="#8884d8"
            label
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );

  const renderBarChart = (title, chartData) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold text-gray-700 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  const renderAreaChart = (title, chartData) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold text-gray-700 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorSolicitacoes" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="name" />
          <YAxis />
          <CartesianGrid strokeDasharray="3 3" />
          <Tooltip />
          <Area type="monotone" dataKey="value" stroke="#8884d8" fillOpacity={1} fill="url(#colorSolicitacoes)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  // Prepare data for charts
  const chartData = [
    { name: 'Solicitações Pendentes', value: pendingSolicitations },
    { name: 'Vínculos Ativos', value: activeVinculos },
  ];

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h2>

      {/* KPIs Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {renderKPI("Total Solicitações", totalSolicitations)}
        {renderKPI("Solicitações Pendentes", pendingSolicitations)}
        {renderKPI("Pacientes na Lista de Espera", totalListaEspera)}
        {renderKPI("Vínculos Ativos", activeVinculos)}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {renderPieChart("Distribuição de Solicitações", chartData)}
        {renderBarChart("Distribuição de Solicitações (Bar Chart)", chartData)}
        {renderAreaChart("Distribuição de Solicitações (Area Chart)", chartData)}
      </div>

      {/* Search and Table Section */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-xl font-bold text-gray-700 mb-4">Detalhes das Solicitações</h3>
        <table className="w-full table-auto bg-white border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Nome</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Período</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Disciplina</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Vinculado</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-4">Carregando...</td>
              </tr>
            ) : (
              solicitacoes.map((item, index) => (
                <tr key={index} className="border-t">
                  <td className="px-4 py-2">{item[4]}</td> {/* Nome do aluno */}
                  <td className="px-4 py-2">{item[3]}</td> {/* Período */}
                  <td className="px-4 py-2">{item[7]}</td> {/* Disciplina */}
                  <td className="px-4 py-2">{item[12] === 'SIM' ? 'Sim' : 'Não'}</td> {/* Vinculado */}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
