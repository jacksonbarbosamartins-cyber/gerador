import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Payroll = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [payrollData, setPayrollData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [downloading, setDownloading] = useState(false);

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

    setCalculating(true);
    try {
      const response = await api.calculatePayroll(selectedEmployee);
      setPayrollData(response.data);
    } catch (error) {
      console.error('Erro ao calcular folha:', error);
      alert('Erro ao calcular folha de pagamento');
    } finally {
      setCalculating(false);
    }
  };

  const handleDownloadHolerite = async () => {
    if (!selectedEmployee) {
      alert('Selecione um funcionário');
      return;
    }

    setDownloading(true);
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
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao baixar holerite:', error);
      alert('Erro ao gerar holerite');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div>
        <h1 className="text-4xl font-bold text-gray-800 mb-8">💰 Folha de Pagamento</h1>
        <div className="alert-info">
          <p>📄 Nenhum funcionário cadastrado. Cadastre funcionários na aba "Funcionários" primeiro.</p>
        </div>
      </div>
    );
  }

  const selectedEmp = employees.find((e) => e.id === selectedEmployee);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">💰 Folha de Pagamento</h1>
        <p className="text-gray-600">Calcule salários, impostos e gere holerites em PDF</p>
      </div>

      {/* Seleção de funcionário */}
      <div className="card mb-6 bg-gradient-to-r from-blue-50 to-indigo-50">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-2xl">👤</span> Selecionar Funcionário
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Funcionário
            </label>
            <select
              value={selectedEmployee || ''}
              onChange={(e) => {
                setSelectedEmployee(e.target.value);
                setPayrollData(null);
              }}
              className="w-full p-3 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} - {emp.role || 'Sem cargo'} - {formatMoney(emp.salary_bruto)}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleCalculate}
            disabled={calculating}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {calculating ? (
              <>⏳ Calculando...</>
            ) : (
              <>🧮 Calcular Folha</>
            )}
          </button>
        </div>
      </div>

      {/* Dados do funcionário selecionado */}
      {selectedEmp && (
        <div className="card mb-6 bg-white shadow-lg">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-2xl">📋</span> Informações do Funcionário
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
              <p className="text-sm text-gray-600 font-semibold">Nome</p>
              <p className="text-lg font-bold text-gray-800">{selectedEmp.name}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
              <p className="text-sm text-gray-600 font-semibold">CPF</p>
              <p className="text-lg font-bold text-gray-800">{selectedEmp.cpf || 'Não informado'}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
              <p className="text-sm text-gray-600 font-semibold">Cargo</p>
              <p className="text-lg font-bold text-gray-800">{selectedEmp.role || 'Não informado'}</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg border-l-4 border-orange-500">
              <p className="text-sm text-gray-600 font-semibold">Admissão</p>
              <p className="text-lg font-bold text-gray-800">{selectedEmp.admission || 'Não informado'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Resultado dos cálculos */}
      {payrollData && (
        <div>
          {/* Cards de resumo */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg">
              <p className="text-sm font-semibold opacity-90 uppercase">Salário Bruto</p>
              <p className="text-4xl font-bold mt-2">{formatMoney(payrollData.salary_bruto)}</p>
              <p className="text-sm mt-2 opacity-90">Base de cálculo</p>
            </div>

            <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg">
              <p className="text-sm font-semibold opacity-90 uppercase">Total Descontos</p>
              <p className="text-4xl font-bold mt-2">{formatMoney(payrollData.total_deductions)}</p>
              <p className="text-sm mt-2 opacity-90">INSS + IRRF + Outros</p>
            </div>

            <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg">
              <p className="text-sm font-semibold opacity-90 uppercase">Salário Líquido</p>
              <p className="text-4xl font-bold mt-2">{formatMoney(payrollData.salary_liquido)}</p>
              <p className="text-sm mt-2 opacity-90">💰 Valor a receber</p>
            </div>
          </div>

          {/* Tabela detalhada */}
          <div className="card mb-6 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <span className="text-2xl">🧾</span> Demonstrativo de Pagamento
              </h2>
              <button
                onClick={handleDownloadHolerite}
                disabled={downloading}
                className="btn-primary flex items-center gap-2"
              >
                {downloading ? (
                  <>⏳ Gerando...</>
                ) : (
                  <>📥 Baixar Holerite (PDF)</>
                )}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th className="text-left">Descrição</th>
                    <th className="text-right">Proventos</th>
                    <th className="text-right">Descontos</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-green-50">
                    <td className="font-semibold">💵 Salário Base</td>
                    <td className="money text-green-600 text-right font-bold">
                      {formatMoney(payrollData.salary_bruto)}
                    </td>
                    <td className="text-right">-</td>
                  </tr>

                  {payrollData.inss_total > 0 && (
                    <tr className="hover:bg-gray-50">
                      <td>🏛️ INSS (Contribuição Previdenciária)</td>
                      <td className="text-right">-</td>
                      <td className="money text-red-600 text-right font-semibold">
                        {formatMoney(payrollData.inss_total)}
                      </td>
                    </tr>
                  )}

                  {payrollData.ir_total > 0 && (
                    <>
                      <tr className="hover:bg-gray-50">
                        <td>
                          📊 IRRF - Imposto de Renda ({Math.round(payrollData.ir_rate * 100)}%)
                        </td>
                        <td className="text-right">-</td>
                        <td className="money text-red-600 text-right font-semibold">
                          {formatMoney(payrollData.ir_total)}
                        </td>
                      </tr>
                      <tr className="bg-yellow-50">
                        <td className="text-sm italic text-gray-600">
                          └ Parcela a deduzir (IRRF)
                        </td>
                        <td className="text-right">-</td>
                        <td className="money text-gray-500 text-right text-sm">
                          {formatMoney(payrollData.ir_parcela)}
                        </td>
                      </tr>
                    </>
                  )}

                  {payrollData.other_deductions > 0 && (
                    <tr className="hover:bg-gray-50">
                      <td>📝 Outras Deduções</td>
                      <td className="text-right">-</td>
                      <td className="money text-red-600 text-right font-semibold">
                        {formatMoney(payrollData.other_deductions)}
                      </td>
                    </tr>
                  )}

                  <tr className="bg-red-100 border-t-2 border-red-300">
                    <td className="font-bold text-red-800">📉 TOTAL DE DESCONTOS</td>
                    <td className="text-right">-</td>
                    <td className="money font-bold text-red-700 text-right text-lg">
                      {formatMoney(payrollData.total_deductions)}
                    </td>
                  </tr>

                  <tr className="bg-gradient-to-r from-blue-100 to-blue-50 border-t-4 border-blue-500">
                    <td className="font-bold text-blue-900 text-lg">💰 SALÁRIO LÍQUIDO</td>
                    <td className="money font-bold text-blue-700 text-right text-xl">
                      {formatMoney(payrollData.salary_liquido)}
                    </td>
                    <td className="text-right">-</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Detalhamento do INSS */}
          {payrollData.inss_details && payrollData.inss_details.length > 0 && (
            <div className="card bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg mb-6">
              <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">🏛️</span> Detalhamento INSS - Cálculo Progressivo por Faixas (2024)
              </h3>
              <div className="space-y-3">
                {payrollData.inss_details.map((detail, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">
                          Faixa {idx + 1}: {formatMoney(detail.from)} até {formatMoney(detail.to)}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Alíquota: <span className="font-bold text-green-600">{(detail.rate * 100).toFixed(1)}%</span>
                          {' | '}
                          Base de cálculo: <span className="font-semibold">{formatMoney(detail.taxable)}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Desconto nesta faixa:</p>
                        <p className="text-2xl font-bold text-green-600">
                          {formatMoney(detail.amount)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="bg-green-600 text-white p-4 rounded-lg mt-4">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-lg">TOTAL INSS:</p>
                    <p className="text-3xl font-bold">{formatMoney(payrollData.inss_total)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Informações sobre IR */}
          {payrollData.ir_total > 0 && (
            <div className="card bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg">
              <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">📊</span> Informações sobre IRRF (Imposto de Renda Retido na Fonte)
              </h3>
              <div className="space-y-3">
                <div className="bg-white p-4 rounded-lg border-l-4 border-blue-500">
                  <p className="text-sm text-gray-600">Base de cálculo do IR:</p>
                  <p className="text-xl font-bold text-gray-800">
                    {formatMoney(payrollData.base_ir)}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    (Salário - INSS - Outras deduções - Dependentes × R$ 189,59)
                  </p>
                </div>

                <div className="bg-white p-4 rounded-lg border-l-4 border-blue-500">
                  <p className="text-sm text-gray-600">Alíquota aplicada:</p>
                  <p className="text-xl font-bold text-blue-600">
                    {(payrollData.ir_rate * 100).toFixed(1)}%
                  </p>
                </div>

                <div className="bg-white p-4 rounded-lg border-l-4 border-blue-500">
                  <p className="text-sm text-gray-600">Parcela a deduzir:</p>
                  <p className="text-xl font-bold text-gray-800">
                    {formatMoney(payrollData.ir_parcela)}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    Valor fixo descontado conforme tabela progressiva do IR
                  </p>
                </div>

                <div className="bg-blue-600 text-white p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-lg">IRRF A RECOLHER:</p>
                    <p className="text-3xl font-bold">{formatMoney(payrollData.ir_total)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mensagem se não houver IR */}
          {payrollData.ir_total === 0 && (
            <div className="alert-info">
              <p className="font-semibold">
                ℹ️ Este funcionário está ISENTO de Imposto de Renda Retido na Fonte (IRRF)
              </p>
              <p className="text-sm mt-2">
                Base de cálculo: {formatMoney(payrollData.base_ir)} - Abaixo da faixa mínima de tributação
              </p>
            </div>
          )}
        </div>
      )}

      {/* Ajuda */}
      {!payrollData && (
        <div className="card bg-blue-50 border-l-4 border-blue-500">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span className="text-2xl">💡</span> Como usar
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>1️⃣ Selecione um funcionário no campo acima</li>
            <li>2️⃣ Clique em "Calcular Folha" para ver os valores</li>
            <li>3️⃣ Os cálculos de INSS e IRRF são feitos automaticamente</li>
            <li>4️⃣ Clique em "Baixar Holerite (PDF)" para gerar o documento</li>
            <li>
              5️⃣ O holerite em PDF contém todos os detalhes de proventos e descontos
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default Payroll;
