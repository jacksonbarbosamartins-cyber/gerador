import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const DRE = () => {
  const [dreData, setDreData] = useState(null);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [ivaRate, setIvaRate] = useState(12);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dreRes, configRes] = await Promise.all([api.getDRE(), api.getConfig()]);
      setDreData(dreRes.data);
      setConfig(configRes.data);
      setIvaRate(configRes.data.iva_rate * 100);
    } catch (error) {
      console.error('Erro ao carregar DRE:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateConfig = async (e) => {
    e.preventDefault();
    try {
      await api.updateConfig({ iva_rate: ivaRate / 100 });
      setShowConfigModal(false);
      loadData();
      alert('Alíquota IVA atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar configuração:', error);
      alert('Erro ao atualizar alíquota');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await api.downloadDRE();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'DRE_Lucro_Real.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Erro ao baixar DRE:', error);
      alert('Erro ao gerar PDF da DRE');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              📈 DRE - Demonstração do Resultado do Exercício
            </h1>
            <p className="text-gray-600">
              Lucro Real - {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowConfigModal(true)} className="btn-secondary">
              ⚙️ Configurar IVA
            </button>
            <button onClick={handleDownloadPDF} className="btn-primary">
              💾 Baixar PDF
            </button>
          </div>
        </div>
      </div>

      {/* DRE Table */}
      <div className="card mb-6">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th className="text-left">Item</th>
                <th className="text-right">Valor (R$)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-green-50">
                <td className="font-bold text-lg">Receita Bruta</td>
                <td className="money text-lg text-green-600">
                  {formatMoney(dreData?.receita_bruta || 0)}
                </td>
              </tr>
              <tr>
                <td className="pl-8">(-) IVA (simulado - {(config?.iva_rate * 100).toFixed(1)}%)</td>
                <td className="money text-red-600">
                  {formatMoney(dreData?.iva || 0)}
                </td>
              </tr>
              <tr className="bg-blue-50">
                <td className="font-bold">Receita Líquida</td>
                <td className="money font-bold text-blue-600">
                  {formatMoney(dreData?.receita_liquida || 0)}
                </td>
              </tr>
              <tr>
                <td className="pl-8">(-) CPV (Custos Diretos)</td>
                <td className="money text-red-600">
                  {formatMoney(dreData?.cpv || 0)}
                </td>
              </tr>
              <tr>
                <td className="pl-8">(-) Despesas Operacionais (inclui folha)</td>
                <td className="money text-red-600">
                  {formatMoney(dreData?.despesas_operacionais || 0)}
                </td>
              </tr>
              <tr className="bg-yellow-50">
                <td className="font-bold text-lg">Lucro Operacional</td>
                <td className="money font-bold text-lg">
                  <span
                    className={dreData?.lucro_operacional >= 0 ? 'text-green-600' : 'text-red-600'}
                  >
                    {formatMoney(dreData?.lucro_operacional || 0)}
                  </span>
                </td>
              </tr>
              <tr>
                <td className="pl-8">(-) IRPJ (15%)</td>
                <td className="money text-red-600">
                  {formatMoney(dreData?.irpj || 0)}
                </td>
              </tr>
              <tr>
                <td className="pl-8">(-) Adicional IRPJ (10% sobre parcela excedente)</td>
                <td className="money text-red-600">
                  {formatMoney(dreData?.adicional_irpj || 0)}
                </td>
              </tr>
              <tr>
                <td className="pl-8">(-) CSLL (9%)</td>
                <td className="money text-red-600">
                  {formatMoney(dreData?.csll || 0)}
                </td>
              </tr>
              <tr className="bg-gradient-to-r from-blue-500 to-blue-600">
                <td className="font-bold text-xl text-white">Lucro Líquido (Real)</td>
                <td className="font-bold text-xl text-white">
                  {formatMoney(dreData?.lucro_liquido || 0)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Observações */}
      <div className="card bg-blue-50">
        <h3 className="font-bold text-gray-800 mb-3">
          📝 Observações sobre o Cálculo
        </h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>
            • <strong>IRPJ:</strong> Alíquota de 15% sobre o lucro operacional, com adicional de 10% sobre a parcela que exceder R$ 20.000,00.
          </li>
          <li>
            • <strong>CSLL:</strong> Contribuição Social sobre o Lucro Líquido de 9% (aplicado automaticamente quando há lucro operacional).
          </li>
          <li>
            • <strong>IVA:</strong> Simulação de tributos sobre consumo/faturamento (pode ser ajustado nas configurações).
          </li>
          <li>
            • <strong>CPV:</strong> Custo dos Produtos Vendidos (custos diretos).
          </li>
          <li>
            • <strong>Despesas Operacionais:</strong> Inclui custos indiretos e folha de pagamento.
          </li>
        </ul>
      </div>

      {/* Modal de configuração */}
      {showConfigModal && (
        <div className="modal-overlay" onClick={() => setShowConfigModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              ⚙️ Configurar Alíquota de IVA
            </h2>
            <form onSubmit={handleUpdateConfig}>
              <div className="form-group">
                <label>Alíquota IVA (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={ivaRate}
                  onChange={(e) => setIvaRate(parseFloat(e.target.value))}
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  💡 A alíquota de IVA é uma simulação de tributos sobre o faturamento/consumo.
                  Ajuste conforme necessário para seu negócio.
                </p>
              </div>

              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DRE;
