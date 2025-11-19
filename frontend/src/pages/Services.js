import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Services = () => {
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Agora usa title (não description)
  const [formData, setFormData] = useState({
    title: '',
    value: '',
  });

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

    const payload = {
      title: formData.title,
      value: Number(formData.value),
    };

    try {
      await api.createService(payload);
      setShowModal(false);

      setFormData({
        title: '',
        value: '',
      });

      loadServices();
      alert('Serviço cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar serviço:', error);
      alert('Erro ao cadastrar serviço');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este serviço?')) {
      try {
        await api.deleteService(id);
        loadServices();
        alert('Serviço deletado com sucesso!');
      } catch (error) {
        console.error('Erro ao deletar serviço:', error);
        alert('Erro ao deletar serviço');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🛠️ Serviços
          </h1>
          <p className="text-gray-600">Gerencie os serviços oferecidos</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          + Novo Serviço
        </button>
      </div>

      <div className="card">
        {services.length === 0 ? (
          <div className="alert-info">
            <p>📄 Nenhum serviço cadastrado. Clique em "Novo Serviço" para adicionar.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Valor</th>
                  <th>Data de Cadastro</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {services.map((srv) => (
                  <tr key={srv.id}>
                    <td className="font-semibold">{srv.title}</td>
                    <td className="money">{formatMoney(srv.value)}</td>
                    <td>{new Date(srv.created_at).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(srv.id)}
                        className="btn-danger"
                      >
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
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              Novo Serviço
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Título *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Valor (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.value}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      value: e.target.value === '' ? '' : e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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

export default Services;
