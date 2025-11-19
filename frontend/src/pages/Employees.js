import React, { useEffect, useState } from "react";
import { api, formatMoney } from "../utils/api";

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [employeeForm, setEmployeeForm] = useState({
    name: "",
    role: "",
    salary: "",
    benefits: "",
    extraHours: "",
    thirteenth: "",
    dsr: "",
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const res = await api.getEmployees();
      setEmployees(res.data);
    } catch (error) {
      console.error("Erro ao carregar funcionários:", error);
      alert("Erro ao carregar funcionários");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const salary = parseFloat(employeeForm.salary) || 0;
    const benefits = parseFloat(employeeForm.benefits) || 0;
    const extraHours = parseFloat(employeeForm.extraHours) || 0;
    const thirteenth = parseFloat(employeeForm.thirteenth) || 0;
    const dsr = parseFloat(employeeForm.dsr) || 0;

    const payload = {
      name: employeeForm.name,
      role: employeeForm.role,
      salary,
      benefits,
      extraHours,
      thirteenth,
      dsr,
      totalSalary: salary + benefits + extraHours + thirteenth + dsr,
    };

    try {
      await api.createEmployee(payload);
      alert("Funcionário cadastrado com sucesso!");

      setEmployeeForm({
        name: "",
        role: "",
        salary: "",
        benefits: "",
        extraHours: "",
        thirteenth: "",
        dsr: "",
      });

      setShowModal(false);
      loadEmployees();
    } catch (error) {
      console.error("Erro ao criar funcionário:", error);
      alert("Erro ao criar funcionário");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Deseja realmente deletar este funcionário?")) return;
    try {
      await api.deleteEmployee(id);
      alert("Funcionário deletado!");
      loadEmployees();
    } catch (error) {
      console.error("Erro ao deletar funcionário:", error);
      alert("Erro ao deletar funcionário");
    }
  };

  if (loading) return <div className="text-center py-8">Carregando...</div>;

  return (
    <div>
      <h1 className="text-4xl font-bold mb-4">👔 Funcionários</h1>

      <button onClick={() => setShowModal(true)} className="btn-primary mb-4">
        + Novo Funcionário
      </button>

      {employees.length === 0 ? (
        <p>Nenhum funcionário cadastrado.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Cargo</th>
              <th>Salário</th>
              <th>Benefícios</th>
              <th>Horas Extras</th>
              <th>13º</th>
              <th>DSR</th>
              <th>Total</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td>{emp.name}</td>
                <td>{emp.role}</td>
                <td>{formatMoney(emp.salary)}</td>
                <td>{formatMoney(emp.benefits)}</td>
                <td>{formatMoney(emp.extraHours)}</td>
                <td>{formatMoney(emp.thirteenth)}</td>
                <td>{formatMoney(emp.dsr)}</td>
                <td>{formatMoney(emp.totalSalary)}</td>
                <td>
                  <button
                    className="btn-danger"
                    onClick={() => handleDelete(emp.id)}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Novo Funcionário</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nome *</label>
                <input
                  type="text"
                  value={employeeForm.name}
                  onChange={(e) =>
                    setEmployeeForm({ ...employeeForm, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Cargo *</label>
                <input
                  type="text"
                  value={employeeForm.role}
                  onChange={(e) =>
                    setEmployeeForm({ ...employeeForm, role: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Salário Base (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={employeeForm.salary}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      salary: e.target.value,
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Benefícios (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={employeeForm.benefits}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      benefits: e.target.value,
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Horas Extras (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={employeeForm.extraHours}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      extraHours: e.target.value,
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>13º Salário (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={employeeForm.thirteenth}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      thirteenth: e.target.value,
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>DSR (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={employeeForm.dsr}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      dsr: e.target.value,
                    })
                  }
                />
              </div>

              <div className="flex gap-4 mt-4">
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
