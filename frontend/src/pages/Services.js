import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Services = () => {
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ description: '', value: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const response = await api.getServices();
      setServices(response.data);
    } catch (error) {
      console.error('Erro ao carregar serviços:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createService(formData);
      setShowModal(false);
      setFormData({ description: '', value: 0 });
      loadServices();
      alert('✅ Serviço cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar serviço:', error);
      alert('❌ Erro ao cadastrar serviço');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('🗑️ Tem certeza que deseja deletar este serviço?')) {
      try {
        await api.deleteService(id);
        loadServices();
        alert('✅ Serviço deletado com sucesso!');
      } catch (error) {
        console.error('Erro ao deletar serviço:', error);
        alert('❌ Erro ao deletar serviço');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-8">⏳ Carregando...</div>;
  }

  const totalValue = services.reduce((sum, s) => sum + s.value, 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            🛠️ Serviços
          </h1>
          <p className="text-gray-600 text-lg">Gerencie os serviços oferecidos pela empresa</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary shadow-lg hover:shadow-xl transition-all flex items-center gap-2">
          <span className="text-xl">➕</span> Novo Serviço
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-xl">
          <div className="flex items-center gap-3">
            <span className="text-4xl">🛠️</span>
            <div>
              <p className="text-sm opacity-90">Total de Serviços</p>
              <p className="text-5xl font-bold">{services.length}</p>
            </div>
          </div>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white shadow-xl">
          <div className="flex items-center gap-3">
            <span className="text-4xl">💰</span>
            <div>
              <p className="text-sm opacity-90">Valor Total dos Serviços</p>
              <p className="text-3xl font-bold">{formatMoney(totalValue)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
          <span className="text-3xl">📋</span> Lista de Serviços
        </h2>
        {services.length === 0 ? (
          <div className="alert-info">
            <p className="flex items-center gap-2"><span className="text-2xl">📄</span> Nenhum serviço cadastrado. Clique em "Novo Serviço" para adicionar.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Valor</th>
                  <th>Data de Cadastro</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {services.map((srv) => (
                  <tr key={srv.id}>
                    <td className="font-semibold text-gray-800">{srv.description}</td>
                    <td className="money text-green-600 font-bold">{formatMoney(srv.value)}</td>
                    <td>{new Date(srv.created_at).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <button onClick={() => handleDelete(srv.id)} className="btn-danger flex items-center gap-2">
                        🗑️ Deletar
                      </button>
                    </td>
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
            <h2 className="text-3xl font-bold mb-6 text-gray-800 flex items-center gap-3">
              <span className="text-4xl">➕</span> Novo Serviço
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>📝 Descrição *</label>
                <input type="text" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required placeholder="Ex: Consultoria, Manutenção, etc" />
              </div>
              <div className="form-group">
                <label>💰 Valor (R$) *</label>
                <input type="number" step="0.01" value={formData.value || 0} onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })} required placeholder="0.00" />
              </div>
              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">✅ Salvar</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">❌ Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;