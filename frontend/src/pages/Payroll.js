import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Payroll = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [payrollData, setPayrollData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [horasExtras, setHorasExtras] = useState(0.0);
  const [faltas, setFaltas] = useState(0.0);
  const [vt, setVt] = useState(0.0);
  const [vr, setVr] = useState(0.0);

  useEffect(() => { loadEmployees(); }, []);

  const loadEmployees = async () => {
    try {
      const res = await api.getEmployees();
      setEmployees(res.data);
      if(res.data.length>0) setSelectedEmployee(res.data[0].id);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleCalculate = async () => {
    if(!selectedEmployee) return alert('Selecione um funcionário');
    try {
      const params = new URLSearchParams({
        horas_extras_amount: horasExtras || 0,
        faltas_amount: faltas || 0,
        vt: vt || 0,
        vr: vr || 0
      }).toString();
      const res = await api.calculatePayroll(selectedEmployee, params);
      setPayrollData(res.data);
    } catch(err) { console.error(err); alert('Erro ao calcular folha'); }
  };

  const handleDownloadHolerite = async () => {
    if(!selectedEmployee) return alert('Selecione um funcionário');
    try {
      const params = new URLSearchParams({
        horas_extras_amount: horasExtras || 0,
        faltas_amount: faltas || 0,
        vt: vt || 0,
        vr: vr || 0
      }).toString();
      const res = await api.downloadPayroll(selectedEmployee, params);
      const url = window.URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `holerite_${selectedEmployee}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch(err){ console.error(err); alert('Erro ao gerar holerite'); }
  };

  if(loading) return <div>Carregando...</div>;
  if(employees.length===0) return <div>Nenhum funcionário cadastrado</div>;

  return (
    <div>
      <h1>💰 Folha de Pagamento</h1>
      <select value={selectedEmployee} onChange={e=>{ setSelectedEmployee(e.target.value); setPayrollData(null); }}>
        {employees.map(emp=><option key={emp.id} value={emp.id}>{emp.name}</option>)}
      </select>
      <input type="number" step="0.01" value={horasExtras} onChange={e=>setHorasExtras(e.target.value)} placeholder="Horas Extras" />
      <input type="number" step="0.01" value={faltas} onChange={e=>setFaltas(e.target.value)} placeholder="Faltas" />
      <input type="number" step="0.01" value={vt} onChange={e=>setVt(e.target.value)} placeholder="VT" />
      <input type="number" step="0.01" value={vr} onChange={e=>setVr(e.target.value)} placeholder="VR" />

      <button onClick={handleCalculate}>📊 Calcular Folha</button>

      {payrollData && (
        <div>
          <h2>Resultado</h2>
          <table>
            <tbody>
              <tr><td>Salário Base</td><td>{formatMoney(payrollData.salary_bruto)}</td></tr>
              <tr><td>Horas Extras</td><td>{formatMoney(payrollData.horas_extras)}</td></tr>
              <tr><td>Faltas</td><td>{formatMoney(payrollData.faltas)}</td></tr>
              <tr><td>VT/VR</td><td>{formatMoney((payrollData.vt||0)+(payrollData.vr||0))}</td></tr>
              <tr><td>INSS</td><td>{formatMoney(payrollData.inss)}</td></tr>
              <tr><td>IRRF</td><td>{formatMoney(payrollData.irrf)}</td></tr>
              <tr><td>Salário Líquido</td><td>{formatMoney(payrollData.salary_liquido)}</td></tr>
            </tbody>
          </table>
          <button onClick={handleDownloadHolerite}>💾 Baixar Holerite</button>
        </div>
      )}
    </div>
  );
};

export default Payroll;
