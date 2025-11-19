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
    setLoading(true);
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
      alert('Taxa IVA atualizada!');
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao atualizar');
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
      alert('Erro ao gerar PDF');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">DRE - Demonstracao do Resultado</h1>
          <p className="text-gray-600">Lucro Real</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowConfigModal(true)} className="btn-secondary">Configurar IVA</button>
          <button onClick={handleDownloadPDF} className="btn-primary">Baixar PDF</button>
          <button onClick={loadData} className="btn-primary">📊 Calcular DRE</button>
        </div>
      </div>

      <div className="card mb-6 overflow-x-auto">
        <table>
          <thead><tr><th>Item</th><th>Valor</th></tr></thead>
          <tbody>
            <tr className="bg-green-50">
              <td className="font-bold">Receita Bruta</td>
              <td className="money text-green-600">{formatMoney(dreData?.receita_bruta || 0)}</td>
            </tr>
            <tr>
              <td className="pl-8">(-) IVA ({(config?.iva_rate*100).toFixed(1)}%)</td>
              <td className="money text-red-600">{formatMoney(dreData?.iva || 0)}</td>
            </tr>
            <tr className="bg-blue-50">
              <td className="font-bold">Receita Liquida</td>
              <td className="money font-bold text-blue-600">{formatMoney(dreData?.receita_liquida || 0)}</td>
            </tr>
            <tr>
              <td className="pl-8">(-) CPV</td>
              <td className="money text-red-600">{formatMoney(dreData?.cpv || 0)}</td>
            </tr>
            <tr>
              <td className="pl-8">(-) Despesas Operacionais</td>
              <td className="money text-red-600">{formatMoney(dreData?.despesas_operacionais || 0)}</td>
            </tr>
            <tr className="bg-yellow-50">
              <td className="font-bold">Lucro Operacional</td>
              <td className="money font-bold">
                <span className={dreData?.lucro_operacional >= 0 ? 'text-green-600' : 'text-red-600'}>
                  {formatMoney(dreData?.lucro_operacional || 0)}
                </span>
              </td>
            </tr>
            <tr>
              <td className="pl-8">(-) IRPJ (15%)</td>
              <td className="money text-red-600">{formatMoney(dreData?.irpj || 0)}</td>
            </tr>
            <tr>
              <td className="pl-8">(-) Adicional IRPJ (10%)</td>
              <td className="money text-red-600">{formatMoney(dreData?.adicional_irpj || 0)}</td>
            </tr>
            <tr>
              <td className="pl-8">(-) CSLL (9%)</td>
              <td className="money text-red-600">{formatMoney(dreData?.csll || 0)}</td>
            </tr>
            <tr className="bg-gradient-to-r from-blue-500 to-blue-600">
              <td className="font-bold text-xl text-white">Lucro Liquido</td>
              <td className="font-bold text-xl text-white">{formatMoney(dreData?.lucro_liquido || 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {showConfigModal && (
        <div className="modal-overlay" onClick={() => setShowConfigModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-6">Configurar IVA</h2>
            <form onSubmit={handleUpdateConfig}>
              <div className="form-group">
                <label>Taxa IVA (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={ivaRate || 0}
                  onChange={(e) => setIvaRate(parseFloat(e.target.value) || 0)}
                  required
                />
              </div>
              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">Salvar</button>
                <button type="button" onClick={() => setShowConfigModal(false)} className="btn-secondary flex-1">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DRE;
