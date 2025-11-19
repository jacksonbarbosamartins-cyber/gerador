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
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Indicadores Financeiros</h1>
        <p className="text-gray-600">Analise de desempenho</p>
      </div>

      {/* Indicadores financeiros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-gray-900 card-hover">
          <p className="text-sm font-semibold opacity-90">RECEITA</p>
          <p className="text-4xl font-bold mt-3">{formatMoney(indicators?.receita || 0)}</p>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-gray-900 card-hover">
          <p className="text-sm font-semibold opacity-90">CUSTOS</p>
          <p className="text-4xl font-bold mt-3">{formatMoney(indicators?.custos || 0)}</p>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-gray-900 card-hover">
          <p className="text-sm font-semibold opacity-90">IMPOSTOS</p>
          <p className="text-4xl font-bold mt-3">{formatMoney(indicators?.impostos || 0)}</p>
        </div>

        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-gray-900 card-hover">
          <p className="text-sm font-semibold opacity-90">LUCRO</p>
          <p className="text-4xl font-bold mt-3">{formatMoney(indicators?.lucro || 0)}</p>
          <p className="text-sm mt-2">Margem: {indicators?.margem || 0}%</p>
        </div>

      </div>

      {/* Vendas por tipo e estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Vendas por Tipo</h2>

          {Object.keys(salesByKind).length === 0 ? (
            <div className="alert-info">
              <p>Nenhuma venda registrada</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(salesByKind).map(([kind, data]) => (
                <div key={kind} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-bold">{kind}</p>
                      <p className="text-sm text-gray-600">{data.count} venda(s)</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-blue-600">
                        {formatMoney(data.total)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Estatísticas</h2>

          <div className="space-y-4">
            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span>Funcionarios</span>
              <span className="text-2xl font-bold text-blue-600">
                {indicators?.employees_count || 0}
              </span>
            </div>

            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span>Servicos</span>
              <span className="text-2xl font-bold text-blue-600">
                {indicators?.services_count || 0}
              </span>
            </div>

            <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
              <span>Produtos</span>
              <span className="text-2xl font-bold text-blue-600">
                {indicators?.products_count || 0}
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Indicators;
