import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Payroll = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [payrollData, setPayrollData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const response = await api.getEmployees();
      setEmployees(response.data);
      if (response.data.length > 0) {
        setSelectedEmployee(response.data[0].id);
      }
    } catch (error) {
      console.error('Erro ao carregar funcionários:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async () => {
    if (!selectedEmployee) {
      alert('Selecione um funcionário');
      return;
    }

    try {
      const response = await api.calculatePayroll(selectedEmployee);
      setPayrollData(response.data);
    } catch (error) {
      console.error('Erro ao calcular folha:', error);
      alert('Erro ao calcular folha de pagamento');
    }
  };

  const handleDownloadHolerite = async () => {
    if (!selectedEmployee) {
      alert('Selecione um funcionário');
      return;
    }

    try {
      const response = await api.downloadHolerite(selectedEmployee);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const emp = employees.find((e) => e.id === selectedEmployee);
      link.setAttribute('download', `holerite_${emp?.name.replace(/ /g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Erro ao baixar holerite:', error);
      alert('Erro ao gerar holerite');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  if (employees.length === 0) {
    return (
      <div>
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          💰 Folha de Pagamento
        </h1>
        <div className="alert-info">
          <p>📄 Nenhum funcionário cadastrado. Cadastre funcionários na aba "Funcionários" primeiro.</p>
        </div>
      </div>
    );
  }

  const selectedEmp = employees.find((e) => e.id === selectedEmployee);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          💰 Folha de Pagamento
        </h1>
        <p className="text-gray-600">Calcule e gere holerites de funcionários</p>
      </div>

      {/* Seleção de funcionário */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          Selecionar Funcionário
        </h2>
        <div className="flex gap-4 items-end">
          <div className="form-group flex-1 mb-0">
            <label>Funcionário</label>
            <select
              value={selectedEmployee || ''}
              onChange={(e) => {
                setSelectedEmployee(e.target.value);
                setPayrollData(null);
              }}
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} - {emp.role || 'Sem cargo'}
                </option>
              ))}
            </select>
          </div>
          <button onClick={handleCalculate} className="btn-primary">
            📊 Calcular Folha
          </button>
        </div>
      </div>

      {/* Dados do funcionário selecionado */}
      {selectedEmp && (
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Dados do Funcionário
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Nome</p>
              <p className="font-semibold text-gray-800">{selectedEmp.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">CPF</p>
              <p className="font-semibold text-gray-800">{selectedEmp.cpf || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Cargo</p>
              <p className="font-semibold text-gray-800">{selectedEmp.role || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Admissão</p>
              <p className="font-semibold text-gray-800">{selectedEmp.admission || '-'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Resultado dos cálculos */}
      {payrollData && (
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              Cálculo da Folha de Pagamento
            </h2>
            <button onClick={handleDownloadHolerite} className="btn-primary">
              💾 Baixar Holerite (PDF)
            </button>
          </div>

          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Proventos</th>
                  <th>Descontos</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-semibold">Salário Base</td>
                  <td className="money text-green-600">
                    {formatMoney(payrollData.salary_bruto)}
                  </td>
                  <td>-</td>
                </tr>
                {payrollData.inss_total > 0 && (
                  <tr>
                    <td>INSS (total calculado)</td>
                    <td>-</td>
                    <td className="money text-red-600">
                      {formatMoney(payrollData.inss_total)}
                    </td>
                  </tr>
                )}
                {payrollData.ir_total > 0 && (
                  <>
                    <tr>
                      <td>
                        IRRF ({Math.round(payrollData.ir_rate * 100)}%)
                      </td>
                      <td>-</td>
                      <td className="money text-red-600">
                        {formatMoney(payrollData.ir_total)}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-sm italic">Parcela a deduzir (IRRF)</td>
                      <td>-</td>
                      <td className="money text-gray-500">
                        {formatMoney(payrollData.ir_parcela)}
                      </td>
                    </tr>
                  </>
                )}
                {payrollData.other_deductions > 0 && (
                  <tr>
                    <td>Outras Deduções</td>
                    <td>-</td>
                    <td className="money text-red-600">
                      {formatMoney(payrollData.other_deductions)}
                    </td>
                  </tr>
                )}
                <tr className="bg-gray-100">
                  <td className="font-bold">Total Descontos</td>
                  <td>-</td>
                  <td className="money font-bold text-red-600">
                    {formatMoney(payrollData.total_deductions)}
                  </td>
                </tr>
                <tr className="bg-blue-50">
                  <td className="font-bold text-lg">Salário Líquido</td>
                  <td className="money font-bold text-lg text-green-600">
                    {formatMoney(payrollData.salary_liquido)}
                  </td>
                  <td>-</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Detalhamento do INSS */}
          {payrollData.inss_details && payrollData.inss_details.length > 0 && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-bold text-gray-800 mb-3">
                Detalhamento INSS (progressivo por faixas)
              </h3>
              <div className="space-y-2 text-sm">
                {payrollData.inss_details.map((detail, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      Faixa {idx + 1}: {formatMoney(detail.from)} até {formatMoney(detail.to)} ({Math.round(detail.rate * 100)}%)
                    </span>
                    <span className="font-semibold">
                      {formatMoney(detail.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Payroll;
