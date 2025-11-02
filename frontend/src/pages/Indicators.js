import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Indicators = () => {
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
    return <div className="text-center py-8">Carregando...</div>;
  }

  const salesByKind = {};
  indicators?.sales_data?.forEach((sale) => {
    if (!salesByKind[sale.kind]) {
      salesByKind[sale.kind] = { count: 0, total: 0 };
    }
    salesByKind[sale.kind].count++;
    salesByKind[sale.kind].total += sale.total;
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          📉 Indicadores Financeiros
        </h1>
        <p className="text-gray-600">Análise de desempenho e métricas do negócio</p>
      </div>

      {/* Indicadores principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white card-hover">
          <p className="text-sm font-semibold opacity-90 uppercase">Receita Total</p>
          <p className="text-4xl font-bold mt-3">
            {formatMoney(indicators?.receita || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">Total de vendas</p>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white card-hover">
          <p className="text-sm font-semibold opacity-90 uppercase">Custos Totais</p>
          <p className="text-4xl font-bold mt-3">
            {formatMoney(indicators?.custos || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">Diretos + Indiretos</p>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white card-hover">
          <p className="text-sm font-semibold opacity-90 uppercase">Impostos</p>
          <p className="text-4xl font-bold mt-3">
            {formatMoney(indicators?.impostos || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">Tributos sobre receita</p>
        </div>

        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white card-hover">
          <p className="text-sm font-semibold opacity-90 uppercase">Lucro</p>
          <p className="text-4xl font-bold mt-3">
            {formatMoney(indicators?.lucro || 0)}
          </p>
          <p className="text-sm mt-2 opacity-90">
            Margem: {indicators?.margem || 0}%
          </p>
        </div>
      </div>

      {/* Vendas por tipo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            📈 Vendas por Tipo
          </h2>
          {Object.keys(salesByKind).length === 0 ? (
            <div className="alert-info">
              <p>📄 Nenhuma venda registrada ainda.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(salesByKind).map(([kind, data]) => (
                <div key={kind} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold text-gray-800">{kind}</p>
                      <p className="text-sm text-gray-600">{data.count} venda(s)</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">
                        {formatMoney(data.total)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 bg-white rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-blue-600 h-full"
                      style={{
                        width: `${(data.total / indicators.receita) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Estatísticas gerais */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            📋 Estatísticas Gerais
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-semibold text-gray-700">
                👥 Funcionários
              </span>
              <span className="text-2xl font-bold text-blue-600">
                {indicators?.employees_count || 0}
              </span>
            </div>
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-semibold text-gray-700">
                🛠️ Serviços
              </span>
              <span className="text-2xl font-bold text-blue-600">
                {indicators?.services_count || 0}
              </span>
            </div>
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-semibold text-gray-700">
                🛒 Produtos
              </span>
              <span className="text-2xl font-bold text-blue-600">
                {indicators?.products_count || 0}
              </span>
            </div>
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-semibold text-gray-700">
                📊 Total de Vendas
              </span>
              <span className="text-2xl font-bold text-blue-600">
                {indicators?.sales_data?.length || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Análise de margem */}
      <div className="card bg-gradient-to-br from-purple-50 to-blue-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          🔍 Análise de Rentabilidade
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-600 mb-2">Margem de Lucro</p>
            <p className="text-4xl font-bold text-blue-600">
              {indicators?.margem?.toFixed(2) || 0}%
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Lucro / Receita Total
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">Participação dos Custos</p>
            <p className="text-4xl font-bold text-red-600">
              {indicators?.receita > 0
                ? ((indicators.custos / indicators.receita) * 100).toFixed(2)
                : 0}
              %
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Custos / Receita Total
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">Participação dos Impostos</p>
            <p className="text-4xl font-bold text-yellow-600">
              {indicators?.receita > 0
                ? ((indicators.impostos / indicators.receita) * 100).toFixed(2)
                : 0}
              %
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Impostos / Receita Total
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Indicators;
