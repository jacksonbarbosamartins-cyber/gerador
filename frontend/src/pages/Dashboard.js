import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [indicators, setIndicators] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await api.getIndicators();
      setIndicators(response.data);
    } catch (error) {
      console.error('Erro ao carregar indicadores:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          📊 Dashboard
        </h1>
        <p className="text-gray-600">
          Visão geral do sistema de folha de pagamento e contabilidade
        </p>
      </div>

      {/* Estatísticas principais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="metric-card card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase">
                Funcionários
              </p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {indicators?.employees_count || 0}
              </p>
            </div>
            <div className="text-5xl">👥</div>
          </div>
          <Link
            to="/employees"
            className="text-blue-600 text-sm font-semibold mt-4 inline-block hover:underline"
          >
            Ver todos →
          </Link>
        </div>

        <div className="metric-card card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase">
                Serviços
              </p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {indicators?.services_count || 0}
              </p>
            </div>
            <div className="text-5xl">🛠️</div>
          </div>
          <Link
            to="/services"
            className="text-blue-600 text-sm font-semibold mt-4 inline-block hover:underline"
          >
            Ver todos →
          </Link>
        </div>

        <div className="metric-card card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase">
                Produtos
              </p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {indicators?.products_count || 0}
              </p>
            </div>
            <div className="text-5xl">🛒</div>
          </div>
          <Link
            to="/products"
            className="text-blue-600 text-sm font-semibold mt-4 inline-block hover:underline"
          >
            Ver todos →
          </Link>
        </div>
      </div>

      {/* Indicadores financeiros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-gray-900 card-hover">
          <p className="text-sm font-semibold opacity-90 uppercase">Receita Total</p>
          <p className="text-3xl font-bold mt-2">
            {formatMoney(indicators?.receita || 0)}
          </p>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-gray-900 card-hover">
          <p className="text-sm font-semibold opacity-90 uppercase">Custos</p>
          <p className="text-3xl font-bold mt-2">
            {formatMoney(indicators?.custos || 0)}
          </p>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-gray-900 card-hover">
          <p className="text-sm font-semibold opacity-90 uppercase">Impostos</p>
          <p className="text-3xl font-bold mt-2">
            {formatMoney(indicators?.impostos || 0)}
          </p>
        </div>

        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-gray-900 card-hover">
          <p className="text-sm font-semibold opacity-90 uppercase">Lucro</p>
          <p className="text-3xl font-bold mt-2">
            {formatMoney(indicators?.lucro || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">
            Margem: {indicators?.margem || 0}%
          </p>
        </div>

      </div>

      {/* Links rápidos */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          🚀 Ações Rápidas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/employees"
            className="btn-primary text-center block"
          >
            👥 Gerenciar Funcionários
          </Link>
          <Link
            to="/payroll"
            className="btn-primary text-center block"
          >
            💰 Gerar Holerite
          </Link>
          <Link
            to="/dre"
            className="btn-primary text-center block"
          >
            📈 Ver DRE
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

