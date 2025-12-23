import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Investments = () => {
  const [view, setView] = useState('payback'); // payback ou juros-compostos
  const [investments, setInvestments] = useState([]);
  const [selectedInvestment, setSelectedInvestment] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Estado para Juros Compostos
  const [jurosForm, setJurosForm] = useState({
    capital_inicial: 10000,
    taxa_juros: 10,
    tempo: 5,
    aporte_mensal: 0
  });
  const [jurosResult, setJurosResult] = useState(null);
  
  const [investmentForm, setInvestmentForm] = useState({
    name: '',
    initial_investment: 0,
    cash_flows: [0, 0, 0, 0, 0],
    discount_rate: 10
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getInvestments();
      setInvestments(res.data);
    } catch (error) {
      console.error('Erro ao carregar investimentos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createInvestment({
        ...investmentForm,
        initial_investment: parseFloat(investmentForm.initial_investment),
        discount_rate: parseFloat(investmentForm.discount_rate),
        cash_flows: investmentForm.cash_flows.map(f => parseFloat(f))
      });
      setShowModal(false);
      setInvestmentForm({
        name: '',
        initial_investment: 0,
        cash_flows: [0, 0, 0, 0, 0],
        discount_rate: 10
      });
      loadData();
      alert('✅ Investimento cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar investimento:', error);
      alert('❌ Erro ao cadastrar investimento');
    }
  };

  const handleAnalyze = async (invId) => {
    try {
      const res = await api.getInvestmentAnalysis(invId);
      setSelectedInvestment(res.data.investment);
      setAnalysis(res.data.analysis);
    } catch (error) {
      console.error('Erro ao analisar investimento:', error);
      alert('❌ Erro ao analisar investimento');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('🗑️ Tem certeza que deseja deletar este investimento?')) {
      try {
        await api.deleteInvestment(id);
        loadData();
        if (selectedInvestment?.id === id) {
          setSelectedInvestment(null);
          setAnalysis(null);
        }
        alert('✅ Investimento deletado!');
      } catch (error) {
        alert('❌ Erro ao deletar investimento');
      }
    }
  };

  const updateCashFlow = (index, value) => {
    const newFlows = [...investmentForm.cash_flows];
    newFlows[index] = value;
    setInvestmentForm({ ...investmentForm, cash_flows: newFlows });
  };

  const addPeriod = () => {
    setInvestmentForm({
      ...investmentForm,
      cash_flows: [...investmentForm.cash_flows, 0]
    });
  };

  const removePeriod = () => {
    if (investmentForm.cash_flows.length > 1) {
      setInvestmentForm({
        ...investmentForm,
        cash_flows: investmentForm.cash_flows.slice(0, -1)
      });
    }
  };

  const calcularJurosCompostos = () => {
    const C = parseFloat(jurosForm.capital_inicial);
    const i = parseFloat(jurosForm.taxa_juros) / 100;
    const t = parseInt(jurosForm.tempo);
    const aporteMensal = parseFloat(jurosForm.aporte_mensal);
    
    // Cálculo sem aportes: M = C × (1 + i)^t
    const montanteSemAporte = C * Math.pow(1 + i, t);
    const jurosSemAporte = montanteSemAporte - C;
    
    // Cálculo com aportes mensais (se houver)
    let evolucao = [];
    let saldoComAporte = C;
    let saldoSemAporte = C;
    let totalAportes = C;
    
    for (let ano = 0; ano <= t; ano++) {
      if (ano > 0) {
        // Aplicar juros anuais
        saldoComAporte = saldoComAporte * (1 + i);
        saldoSemAporte = saldoSemAporte * (1 + i);
        
        // Adicionar aportes mensais (12 meses)
        if (aporteMensal > 0) {
          for (let mes = 0; mes < 12; mes++) {
            saldoComAporte += aporteMensal;
            totalAportes += aporteMensal;
          }
        }
      }
      
      evolucao.push({
        ano: ano,
        saldoComAporte: saldoComAporte,
        saldoSemAporte: saldoSemAporte,
        totalInvestido: totalAportes,
        jurosAcumulados: saldoComAporte - totalAportes
      });
    }
    
    // Juros simples para comparação: J = C × i × t
    const jurosSimples = C * i * t;
    const montanteSimples = C + jurosSimples;
    
    setJurosResult({
      capitalInicial: C,
      taxaJuros: i * 100,
      tempo: t,
      aporteMensal: aporteMensal,
      montanteFinal: saldoComAporte,
      totalInvestido: totalAportes,
      jurosGanhos: saldoComAporte - totalAportes,
      montanteSimples: montanteSimples,
      jurosSimples: jurosSimples,
      evolucao: evolucao
    });
  };

  // Preparar dados para o gráfico
  const chartData = analysis ? investmentForm.cash_flows.map((_, index) => ({
    periodo: `Ano ${index + 1}`,
    'Simples': analysis.accumulated_simple[index],
    'Descontado': analysis.accumulated_discounted[index],
    'Investimento': selectedInvestment.initial_investment
  })) : [];

  if (loading) {
    return <div className="text-center py-8">⏳ Carregando...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
          💰 Análise de Investimentos
        </h1>
        <p className="text-gray-600 text-base sm:text-lg">Ferramentas de Análise Financeira</p>
      </div>

      {/* Navegação entre Abas */}
      <div className="card mb-8 bg-gradient-to-r from-gray-50 to-purple-50 shadow-xl">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setView('payback')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              view === 'payback'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            📊 Payback (VPL/TIR)
          </button>
          <button
            onClick={() => setView('juros-compostos')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              view === 'juros-compostos'
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            💹 Juros Compostos
          </button>
        </div>
      </div>

      {/* VIEW: Payback */}
      {view === 'payback' && (
        <div>
          {/* Botão Novo Investimento */}
          <div className="mb-6">
            <button onClick={() => setShowModal(true)} className="btn-primary shadow-lg">
              ➕ Novo Projeto de Investimento
            </button>
          </div>

          {/* Lista de Investimentos */}
          <div className="card shadow-xl mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">📊 Projetos Cadastrados</h2>
        {investments.length === 0 ? (
          <div className="alert-info">
            <p>📄 Nenhum projeto de investimento cadastrado. Clique em "Novo Projeto" para começar.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Nome do Projeto</th>
                  <th>Investimento Inicial</th>
                  <th>Períodos</th>
                  <th>Taxa de Desconto</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {investments.map((inv) => (
                  <tr key={inv.id} className={selectedInvestment?.id === inv.id ? 'bg-blue-50' : ''}>
                    <td className="font-semibold">{inv.name}</td>
                    <td className="money text-red-600 font-bold">{formatMoney(inv.initial_investment)}</td>
                    <td>{inv.cash_flows.length} anos</td>
                    <td className="font-semibold text-blue-600">{inv.discount_rate}%</td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => handleAnalyze(inv.id)} className="btn-secondary px-3 py-1 text-sm">
                          📈 Analisar
                        </button>
                        <button onClick={() => handleDelete(inv.id)} className="btn-danger px-3 py-1 text-sm">
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Análise e Gráfico */}
      {analysis && selectedInvestment && (
        <div className="space-y-6">
          {/* Resultados da Análise */}
          <div className="card shadow-xl bg-gradient-to-br from-blue-50 to-purple-50">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              📊 Análise: {selectedInvestment.name}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Payback Simples */}
              <div className="bg-white rounded-lg p-6 shadow-md">
                <h3 className="text-xl font-bold text-blue-700 mb-4">⏱️ Payback Simples</h3>
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">
                    {typeof analysis.payback_simple === 'number' 
                      ? `${analysis.payback_simple.toFixed(2)} anos`
                      : analysis.payback_simple
                    }
                  </div>
                  <p className="text-sm text-gray-600">Tempo para recuperar investimento</p>
                  <p className="text-xs text-gray-500 mt-2">
                    💡 Não considera o valor do dinheiro no tempo
                  </p>
                </div>
              </div>

              {/* Payback Descontado */}
              <div className="bg-white rounded-lg p-6 shadow-md">
                <h3 className="text-xl font-bold text-purple-700 mb-4">💎 Payback Descontado</h3>
                <div className="text-center">
                  <div className="text-4xl font-bold text-purple-600 mb-2">
                    {typeof analysis.payback_discounted === 'number' 
                      ? `${analysis.payback_discounted.toFixed(2)} anos`
                      : analysis.payback_discounted
                    }
                  </div>
                  <p className="text-sm text-gray-600">Tempo real para recuperar (VPL)</p>
                  <p className="text-xs text-gray-500 mt-2">
                    💡 Considera o valor do dinheiro no tempo
                  </p>
                </div>
              </div>
            </div>

            {/* Indicadores Adicionais */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-green-100 to-green-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-1">VPL (Valor Presente Líquido)</p>
                <p className={`text-2xl font-bold ${analysis.npv >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {formatMoney(analysis.npv)}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {analysis.npv >= 0 ? '✅ Projeto viável' : '❌ Projeto inviável'}
                </p>
              </div>

              {analysis.tir && (
                <div className="bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-gray-700 mb-1">TIR (Taxa Interna de Retorno)</p>
                  <p className="text-2xl font-bold text-yellow-700">{analysis.tir.toFixed(2)}%</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {analysis.tir > selectedInvestment.discount_rate 
                      ? '✅ Acima da taxa de desconto'
                      : '❌ Abaixo da taxa de desconto'
                    }
                  </p>
                </div>
              )}

              <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-1">Retorno Total (Simples)</p>
                <p className="text-2xl font-bold text-blue-700">
                  {formatMoney(analysis.total_return_simple)}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Lucro: {formatMoney(analysis.total_return_simple - selectedInvestment.initial_investment)}
                </p>
              </div>
            </div>
          </div>

          {/* Gráfico */}
          <div className="card shadow-xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">📈 Gráfico de Recuperação do Investimento</h3>
            <p className="text-sm text-gray-600 mb-4">
              💡 O gráfico mostra a evolução do fluxo de caixa acumulado ao longo do tempo
            </p>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="periodo" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => formatMoney(value)}
                  labelStyle={{ color: '#333' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="Investimento" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Investimento Inicial"
                />
                <Line 
                  type="monotone" 
                  dataKey="Simples" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  name="Fluxo Acumulado Simples"
                />
                <Line 
                  type="monotone" 
                  dataKey="Descontado" 
                  stroke="#9333ea" 
                  strokeWidth={3}
                  name="Fluxo Acumulado Descontado (VPL)"
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>📚 Interpretação:</strong>
              </p>
              <ul className="text-sm text-gray-600 mt-2 space-y-1 ml-4">
                <li>• <strong>Linha azul (Simples):</strong> Soma direta dos fluxos de caixa</li>
                <li>• <strong>Linha roxa (Descontado):</strong> Valor presente dos fluxos (mais realista)</li>
                <li>• <strong>Linha vermelha tracejada:</strong> Valor do investimento inicial</li>
                <li>• <strong>Payback:</strong> Quando a linha cruza a linha vermelha</li>
              </ul>
            </div>
          </div>

          {/* Fluxos de Caixa Detalhados */}
          <div className="card shadow-xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">💵 Fluxos de Caixa Detalhados</h3>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Período</th>
                    <th>Fluxo de Caixa</th>
                    <th>Acumulado Simples</th>
                    <th>Acumulado Descontado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-red-50">
                    <td className="font-bold">Ano 0</td>
                    <td className="money text-red-600 font-bold">-{formatMoney(selectedInvestment.initial_investment)}</td>
                    <td className="money text-red-600">-{formatMoney(selectedInvestment.initial_investment)}</td>
                    <td className="money text-red-600">-{formatMoney(selectedInvestment.initial_investment)}</td>
                  </tr>
                  {selectedInvestment.cash_flows.map((flow, index) => (
                    <tr key={index}>
                      <td className="font-semibold">Ano {index + 1}</td>
                      <td className="money text-green-600 font-bold">{formatMoney(flow)}</td>
                      <td className="money font-bold">
                        {formatMoney(analysis.accumulated_simple[index])}
                      </td>
                      <td className="money font-bold text-purple-600">
                        {formatMoney(analysis.accumulated_discounted[index])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: Juros Compostos */}
      {view === 'juros-compostos' && (
        <div>
          <div className="card shadow-xl mb-8 bg-gradient-to-br from-green-50 to-blue-50">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              💹 Calculadora de Juros Compostos
            </h2>
            
            {/* Explicação da Fórmula */}
            <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
              <h3 className="text-xl font-bold text-green-700 mb-4">📚 Entenda a Fórmula</h3>
              
              <div className="bg-gradient-to-r from-green-100 to-blue-100 p-6 rounded-lg mb-4">
                <p className="text-center text-2xl font-bold text-gray-800 mb-2">
                  M = C × (1 + i)<sup>t</sup>
                </p>
                <p className="text-center text-sm text-gray-600">Fórmula de Juros Compostos</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="font-bold text-blue-700 mb-2">📌 Onde:</p>
                  <ul className="space-y-2 text-gray-700">
                    <li><strong>M</strong> = Montante final (valor futuro)</li>
                    <li><strong>C</strong> = Capital inicial (investimento)</li>
                    <li><strong>i</strong> = Taxa de juros (em decimal)</li>
                    <li><strong>t</strong> = Tempo (em períodos)</li>
                  </ul>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="font-bold text-green-700 mb-2">💡 Exemplo Prático:</p>
                  <p className="text-gray-700">
                    Se você investir <strong>R$ 10.000</strong> a uma taxa de <strong>10% ao ano</strong> por <strong>5 anos</strong>:
                  </p>
                  <p className="text-gray-700 mt-2">
                    M = 10.000 × (1 + 0,10)<sup>5</sup><br/>
                    M = 10.000 × (1,10)<sup>5</sup><br/>
                    M = 10.000 × 1,61051<br/>
                    <strong className="text-green-600">M = R$ 16.105,10</strong>
                  </p>
                </div>
              </div>
              
              <div className="mt-4 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                <p className="text-sm text-gray-700">
                  <strong>🔑 Diferença entre Juros Simples e Compostos:</strong><br/>
                  • <strong>Juros Simples:</strong> J = C × i × t (juros calculados apenas sobre o capital inicial)<br/>
                  • <strong>Juros Compostos:</strong> "Juros sobre juros" - Os juros de cada período são somados ao capital para calcular os juros do próximo período<br/>
                  💰 <strong>Juros Compostos rendem MUITO MAIS no longo prazo!</strong>
                </p>
              </div>
            </div>

            {/* Formulário de Cálculo */}
            <div className="bg-white rounded-lg p-6 shadow-md">
              <h3 className="text-xl font-bold text-gray-800 mb-4">🧮 Calcule seu Investimento</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label>💰 Capital Inicial (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={jurosForm.capital_inicial}
                    onChange={(e) => setJurosForm({ ...jurosForm, capital_inicial: e.target.value })}
                    className="text-lg font-semibold"
                  />
                </div>
                
                <div className="form-group">
                  <label>📊 Taxa de Juros Anual (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={jurosForm.taxa_juros}
                    onChange={(e) => setJurosForm({ ...jurosForm, taxa_juros: e.target.value })}
                    className="text-lg font-semibold"
                  />
                </div>
                
                <div className="form-group">
                  <label>📅 Tempo (anos)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={jurosForm.tempo}
                    onChange={(e) => setJurosForm({ ...jurosForm, tempo: e.target.value })}
                    className="text-lg font-semibold"
                  />
                </div>
                
                <div className="form-group">
                  <label>💵 Aporte Mensal (R$) - Opcional</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={jurosForm.aporte_mensal}
                    onChange={(e) => setJurosForm({ ...jurosForm, aporte_mensal: e.target.value })}
                    className="text-lg font-semibold"
                  />
                  <p className="text-xs text-gray-500 mt-1">💡 Valor adicional investido todo mês</p>
                </div>
              </div>
              
              <button 
                onClick={calcularJurosCompostos}
                className="btn-primary w-full mt-4 text-lg"
              >
                🔢 Calcular Juros Compostos
              </button>
            </div>
          </div>

          {/* Resultados */}
          {jurosResult && (
            <div className="space-y-6">
              {/* Cards de Resultados */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card shadow-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <h3 className="text-sm opacity-90 mb-2">💰 Capital Inicial</h3>
                  <p className="text-3xl font-bold">{formatMoney(jurosResult.capitalInicial)}</p>
                  {jurosResult.aporteMensal > 0 && (
                    <p className="text-sm mt-2 opacity-90">
                      + {formatMoney(jurosResult.aporteMensal)}/mês
                    </p>
                  )}
                </div>
                
                <div className="card shadow-xl bg-gradient-to-br from-green-500 to-green-600 text-white">
                  <h3 className="text-sm opacity-90 mb-2">📈 Montante Final</h3>
                  <p className="text-3xl font-bold">{formatMoney(jurosResult.montanteFinal)}</p>
                  <p className="text-sm mt-2 opacity-90">
                    em {jurosResult.tempo} anos
                  </p>
                </div>
                
                <div className="card shadow-xl bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
                  <h3 className="text-sm opacity-90 mb-2">💎 Juros Ganhos</h3>
                  <p className="text-3xl font-bold">{formatMoney(jurosResult.jurosGanhos)}</p>
                  <p className="text-sm mt-2 opacity-90">
                    {((jurosResult.jurosGanhos / jurosResult.totalInvestido) * 100).toFixed(1)}% de retorno
                  </p>
                </div>
              </div>

              {/* Comparação com Juros Simples */}
              <div className="card shadow-xl">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">⚖️ Comparação: Juros Simples vs Compostos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-red-50 p-6 rounded-lg">
                    <h4 className="font-bold text-red-700 mb-3">📉 Juros Simples</h4>
                    <p className="text-sm text-gray-600 mb-2">J = C × i × t</p>
                    <p className="text-2xl font-bold text-red-600 mb-2">
                      {formatMoney(jurosResult.montanteSimples)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Juros: {formatMoney(jurosResult.jurosSimples)}
                    </p>
                  </div>
                  
                  <div className="bg-green-50 p-6 rounded-lg">
                    <h4 className="font-bold text-green-700 mb-3">📈 Juros Compostos</h4>
                    <p className="text-sm text-gray-600 mb-2">M = C × (1 + i)<sup>t</sup></p>
                    <p className="text-2xl font-bold text-green-600 mb-2">
                      {formatMoney(jurosResult.montanteFinal)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Juros: {formatMoney(jurosResult.jurosGanhos)}
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 p-4 bg-green-100 rounded-lg text-center">
                  <p className="text-lg font-bold text-green-700">
                    💰 Você ganha {formatMoney(jurosResult.montanteFinal - jurosResult.montanteSimples)} a MAIS com juros compostos!
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Isso representa {(((jurosResult.montanteFinal - jurosResult.montanteSimples) / jurosResult.montanteSimples) * 100).toFixed(1)}% a mais de ganho!
                  </p>
                </div>
              </div>

              {/* Gráfico de Evolução */}
              <div className="card shadow-xl">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">📈 Evolução do Investimento</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={jurosResult.evolucao}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="ano" label={{ value: 'Anos', position: 'insideBottom', offset: -5 }} />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => formatMoney(value)}
                      labelStyle={{ color: '#333' }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="totalInvestido" 
                      stroke="#94a3b8" 
                      strokeWidth={2}
                      name="Total Investido"
                      strokeDasharray="5 5"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="saldoComAporte" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      name="Saldo com Juros Compostos"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="jurosAcumulados" 
                      stroke="#f59e0b" 
                      strokeWidth={2}
                      name="Juros Acumulados"
                    />
                  </LineChart>
                </ResponsiveContainer>
                
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>📊 Interpretação do Gráfico:</strong>
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1 ml-4">
                    <li>• <strong>Linha cinza tracejada:</strong> Quanto você investiu ao longo do tempo</li>
                    <li>• <strong>Linha verde:</strong> Valor total com juros compostos (capital + juros)</li>
                    <li>• <strong>Linha laranja:</strong> Apenas os juros ganhos</li>
                    <li>• 📈 Note como a curva verde acelera com o tempo - isso é o "efeito bola de neve" dos juros compostos!</li>
                  </ul>
                </div>
              </div>

              {/* Tabela Detalhada */}
              <div className="card shadow-xl">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">📋 Evolução Ano a Ano</h3>
                <div className="overflow-x-auto">
                  <table>
                    <thead>
                      <tr>
                        <th>Ano</th>
                        <th>Total Investido</th>
                        <th>Saldo Total</th>
                        <th>Juros Acumulados</th>
                        <th>Crescimento (%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jurosResult.evolucao.map((row, index) => (
                        <tr key={index}>
                          <td className="font-bold">{row.ano}</td>
                          <td className="money">{formatMoney(row.totalInvestido)}</td>
                          <td className="money text-green-600 font-bold">{formatMoney(row.saldoComAporte)}</td>
                          <td className="money text-orange-600 font-bold">{formatMoney(row.jurosAcumulados)}</td>
                          <td className="font-bold text-blue-600">
                            {row.totalInvestido > 0 
                              ? `${((row.jurosAcumulados / row.totalInvestido) * 100).toFixed(1)}%`
                              : '0%'
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
      )}

      {/* Modal Novo Investimento */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">➕ Novo Projeto de Investimento</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>📝 Nome do Projeto *</label>
                <input
                  type="text"
                  value={investmentForm.name}
                  onChange={(e) => setInvestmentForm({ ...investmentForm, name: e.target.value })}
                  required
                  placeholder="Ex: Expansão da Fábrica"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label>💰 Investimento Inicial (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={investmentForm.initial_investment}
                    onChange={(e) => setInvestmentForm({ ...investmentForm, initial_investment: e.target.value })}
                    required
                    placeholder="100000"
                  />
                </div>

                <div className="form-group">
                  <label>📊 Taxa de Desconto Anual (%) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={investmentForm.discount_rate}
                    onChange={(e) => setInvestmentForm({ ...investmentForm, discount_rate: e.target.value })}
                    required
                    placeholder="10"
                  />
                  <p className="text-xs text-gray-500 mt-1">💡 Taxa mínima de atratividade (TMA)</p>
                </div>
              </div>

              <div className="form-group">
                <label>💵 Fluxos de Caixa por Período (R$) *</label>
                <div className="space-y-2">
                  {investmentForm.cash_flows.map((flow, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-600 w-20">Ano {index + 1}:</span>
                      <input
                        type="number"
                        step="0.01"
                        value={flow}
                        onChange={(e) => updateCashFlow(index, e.target.value)}
                        required
                        className="flex-1"
                        placeholder="30000"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-3">
                  <button type="button" onClick={addPeriod} className="btn-secondary text-sm">
                    ➕ Adicionar Período
                  </button>
                  {investmentForm.cash_flows.length > 1 && (
                    <button type="button" onClick={removePeriod} className="btn-danger text-sm">
                      ➖ Remover Último
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <p className="text-sm text-gray-700">
                  <strong>💡 Exemplo Prático:</strong><br/>
                  Uma empresa investe R$ 100.000 em uma máquina que gerará:<br/>
                  • Ano 1: R$ 30.000<br/>
                  • Ano 2: R$ 35.000<br/>
                  • Ano 3: R$ 40.000<br/>
                  • Ano 4: R$ 25.000<br/>
                  Taxa de desconto: 10% a.a.
                </p>
              </div>

              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">✅ Cadastrar</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                  ❌ Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Investments;
