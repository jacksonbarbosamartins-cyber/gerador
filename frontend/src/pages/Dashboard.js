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
        <div className="text-xl text-gray-600">⏳ Carregando...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
          📊 Dashboard
        </h1>
        <p className="text-gray-600 text-lg">
          Visão geral do sistema de folha de pagamento e contabilidade
        </p>
      </div>

      {/* Estatísticas principais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xl card-hover transform hover:scale-105 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase opacity-90">
                Funcionários
              </p>
              <p className="text-5xl font-bold mt-3">
                {indicators?.employees_count || 0}
              </p>
            </div>
            <div className="text-6xl opacity-80">👥</div>
          </div>
          <Link
            to="/employees"
            className="mt-4 inline-block text-white hover:text-blue-100 font-semibold transition-colors"
          >
            Ver todos →
          </Link>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-xl card-hover transform hover:scale-105 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase opacity-90">
                Serviços
              </p>
              <p className="text-5xl font-bold mt-3">
                {indicators?.services_count || 0}
              </p>
            </div>
            <div className="text-6xl opacity-80">🛠️</div>
          </div>
          <Link
            to="/services"
            className="mt-4 inline-block text-white hover:text-purple-100 font-semibold transition-colors"
          >
            Ver todos →
          </Link>
        </div>

        <div className="card bg-gradient-to-br from-pink-500 to-pink-600 text-white shadow-xl card-hover transform hover:scale-105 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase opacity-90">
                Produtos
              </p>
              <p className="text-5xl font-bold mt-3">
                {indicators?.products_count || 0}
              </p>
            </div>
            <div className="text-6xl opacity-80">🛒</div>
          </div>
          <Link
            to="/products"
            className="mt-4 inline-block text-white hover:text-pink-100 font-semibold transition-colors"
          >
            Ver todos →
          </Link>
        </div>
      </div>

      {/* Indicadores financeiros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl card-hover">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">💰</span>
            <p className="text-sm font-semibold uppercase opacity-90">Receita Total</p>
          </div>
          <p className="text-4xl font-bold mt-2">
            {formatMoney(indicators?.receita || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">Total de vendas</p>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white shadow-xl card-hover">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">💸</span>
            <p className="text-sm font-semibold uppercase opacity-90">Custos</p>
          </div>
          <p className="text-4xl font-bold mt-2">
            {formatMoney(indicators?.custos || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">Diretos + Indiretos</p>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-orange-600 text-white shadow-xl card-hover">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🏛️</span>
            <p className="text-sm font-semibold uppercase opacity-90">Impostos</p>
          </div>
          <p className="text-4xl font-bold mt-2">
            {formatMoney(indicators?.impostos || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">Tributos</p>
        </div>

        <div className="card bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-xl card-hover">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">📈</span>
            <p className="text-sm font-semibold uppercase opacity-90">Lucro</p>
          </div>
          <p className="text-4xl font-bold mt-2">
            {formatMoney(indicators?.lucro || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">
            Margem: {indicators?.margem?.toFixed(1) || 0}%
          </p>
        </div>
      </div>

      {/* Links rápidos */}
      <div className="card shadow-xl bg-gradient-to-br from-gray-50 to-blue-50">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
          <span className="text-4xl">🚀</span> Ações Rápidas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/employees"
            className="btn-primary text-center flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
          >
            <span className="text-2xl">👥</span>
            Gerenciar Funcionários
          </Link>
          <Link
            to="/payroll"
            className="btn-primary text-center flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
          >
            <span className="text-2xl">💰</span>
            Gerar Holerite
          </Link>
          <Link
            to="/dre"
            className="btn-primary text-center flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
          >
            <span className="text-2xl">📊</span>
            Ver DRE
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;