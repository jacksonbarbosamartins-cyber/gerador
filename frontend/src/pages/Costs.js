import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Costs = () => {
  const [costs, setCosts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ description: '', amount: 0, kind: 'Direct' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCosts();
  }, []);

  const loadCosts = async () => {
    try {
      const response = await api.getCosts();
      setCosts(response.data);
    } catch (error) {
      console.error('Erro ao carregar custos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createCost(formData);
      setShowModal(false);
      setFormData({ description: '', amount: 0, kind: 'Direct' });
      loadCosts();
      alert('✅ Custo cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar custo:', error);
      alert('❌ Erro ao cadastrar custo');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('🗑️ Tem certeza que deseja deletar este custo?')) {
      try {
        await api.deleteCost(id);
        loadCosts();
        alert('✅ Custo deletado com sucesso!');
      } catch (error) {
        console.error('Erro ao deletar custo:', error);
        alert('❌ Erro ao deletar custo');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-8">⏳ Carregando...</div>;
  }

  const directCosts = costs.filter((c) => c.kind === 'Direct');
  const indirectCosts = costs.filter((c) => c.kind === 'Indirect');
  const totalDirect = directCosts.reduce((sum, c) => sum + c.amount, 0);
  const totalIndirect = indirectCosts.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent mb-2">
            💸 Custos
          </h1>
          <p className="text-gray-600 text-lg">Gerencie custos diretos (CPV) e indiretos (despesas)</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary shadow-lg hover:shadow-xl transition-all flex items-center gap-2">
          <span className="text-xl">➕</span> Novo Custo
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white shadow-xl">
          <div className="flex items-center gap-3"><span className="text-4xl">📉</span>
            <div><p className="text-sm opacity-90">Custos Diretos (CPV)</p><p className="text-3xl font-bold">{formatMoney(totalDirect)}</p></div>
          </div>
        </div>
        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-xl">
          <div className="flex items-center gap-3"><span className="text-4xl">📊</span>
            <div><p className="text-sm opacity-90">Custos Indiretos</p><p className="text-3xl font-bold">{formatMoney(totalIndirect)}</p></div>
          </div>
        </div>
        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-xl">
          <div className="flex items-center gap-3"><span className="text-4xl">💰</span>
            <div><p className="text-sm opacity-90">Total de Custos</p><p className="text-3xl font-bold">{formatMoney(totalDirect + totalIndirect)}</p></div>
          </div>
        </div>
      </div>

      <div className="card mb-8 shadow-xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3"><span className="text-3xl">📉</span> Custos Diretos (CPV)</h2>
        {directCosts.length === 0 ? (
          <div className="alert-info"><p className="flex items-center gap-2"><span className="text-2xl">📄</span> Nenhum custo direto cadastrado.</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr><th>Descrição</th><th>Valor</th><th>Data</th><th>Ações</th></tr></thead>
              <tbody>
                {directCosts.map((cost) => (
                  <tr key={cost.id}>
                    <td className="font-semibold text-gray-800">{cost.description}</td>
                    <td className="money text-red-600 font-bold">{formatMoney(cost.amount)}</td>
                    <td>{new Date(cost.created_at).toLocaleDateString('pt-BR')}</td>
                    <td><button onClick={() => handleDelete(cost.id)} className="btn-danger flex items-center gap-2">🗑️ Deletar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card shadow-xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3"><span className="text-3xl">📊</span> Custos Indiretos (Despesas Operacionais)</h2>
        {indirectCosts.length === 0 ? (
          <div className="alert-info"><p className="flex items-center gap-2"><span className="text-2xl">📄</span> Nenhum custo indireto cadastrado.</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr><th>Descrição</th><th>Valor</th><th>Data</th><th>Ações</th></tr></thead>
              <tbody>
                {indirectCosts.map((cost) => (
                  <tr key={cost.id}>
                    <td className="font-semibold text-gray-800">{cost.description}</td>
                    <td className="money text-orange-600 font-bold">{formatMoney(cost.amount)}</td>
                    <td>{new Date(cost.created_at).toLocaleDateString('pt-BR')}</td>
                    <td><button onClick={() => handleDelete(cost.id)} className="btn-danger flex items-center gap-2">🗑️ Deletar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-3xl font-bold mb-6 text-gray-800 flex items-center gap-3"><span className="text-4xl">➕</span> Novo Custo</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>📝 Descrição *</label><input type="text" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required placeholder="Ex: Matéria-prima, Energia, etc" /></div>
              <div className="form-group"><label>💰 Valor (R$) *</label><input type="number" step="0.01" value={formData.amount || 0} onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })} required placeholder="0.00" /></div>
              <div className="form-group">
                <label>🎯 Tipo *</label>
                <select value={formData.kind} onChange={(e) => setFormData({ ...formData, kind: e.target.value })}>
                  <option value="Direct">Direto (CPV)</option>
                  <option value="Indirect">Indireto (Despesa Operacional)</option>
                </select>
                <p className="text-sm text-gray-500 mt-2"><strong>Direto:</strong> Relacionado à produção/venda.<br /><strong>Indireto:</strong> Não relacionado diretamente (aluguel, energia, etc).</p>
              </div>
              <div className="flex gap-4"><button type="submit" className="btn-primary flex-1">✅ Salvar</button><button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">❌ Cancelar</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Costs;