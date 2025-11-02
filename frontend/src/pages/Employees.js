import React, { useEffect, useState } from 'react';
import { api, formatMoney, formatDate } from '../utils/api';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    cpf: '',
    role: '',
    admission: '',
    salary_bruto: 0,
    dependents: 0,
    benefits: 0,
    other_deductions: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const response = await api.getEmployees();
      setEmployees(response.data);
    } catch (error) {
      console.error('Erro ao carregar funcionários:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createEmployee(formData);
      setShowModal(false);
      setFormData({
        name: '',
        cpf: '',
        role: '',
        admission: '',
        salary_bruto: 0,
        dependents: 0,
        benefits: 0,
        other_deductions: 0,
      });
      loadEmployees();
      alert('Funcionário cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar funcionário:', error);
      alert('Erro ao cadastrar funcionário');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este funcionário?')) {
      try {
        await api.deleteEmployee(id);
        loadEmployees();
        alert('Funcionário deletado com sucesso!');
      } catch (error) {
        console.error('Erro ao deletar funcionário:', error);
        alert('Erro ao deletar funcionário');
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
            👥 Funcionários
          </h1>
          <p className="text-gray-600">Gerencie o cadastro de funcionários</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary"
        >
          + Novo Funcionário
        </button>
      </div>

      {/* Tabela de funcionários */}
      <div className="card">
        {employees.length === 0 ? (
          <div className="alert-info">
            <p>📄 Nenhum funcionário cadastrado. Clique em "Novo Funcionário" para adicionar.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Cargo</th>
                  <th>Admissão</th>
                  <th>Salário Bruto</th>
                  <th>Dependentes</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="font-semibold">{emp.name}</td>
                    <td>{emp.cpf || '-'}</td>
                    <td>{emp.role || '-'}</td>
                    <td>{emp.admission || '-'}</td>
                    <td className="money">{formatMoney(emp.salary_bruto)}</td>
                    <td>{emp.dependents}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(emp.id)}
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

      {/* Modal de cadastro */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              Novo Funcionário
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nome *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>CPF</label>
                <input
                  type="text"
                  value={formData.cpf}
                  onChange={(e) =>
                    setFormData({ ...formData, cpf: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Cargo</label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Data de Admissão</label>
                <input
                  type="date"
                  value={formData.admission}
                  onChange={(e) =>
                    setFormData({ ...formData, admission: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Salário Bruto (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.salary_bruto}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      salary_bruto: parseFloat(e.target.value),
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Dependentes</label>
                <input
                  type="number"
                  value={formData.dependents}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      dependents: parseInt(e.target.value),
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Benefícios (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.benefits}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      benefits: parseFloat(e.target.value),
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Outras Deduções (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.other_deductions}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      other_deductions: parseFloat(e.target.value),
                    })
                  }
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

export default Employees;
