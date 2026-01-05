import React, { useState } from 'react';
import { formatMoney } from '../utils/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const JurosCompostos = () => {
  const [jurosForm, setJurosForm] = useState({
    capital_inicial: 10000,
    taxa_juros: 10,
    tempo: 5,
    aporte_mensal: 0
  });
  const [jurosResult, setJurosResult] = useState(null);

  const calcularJurosCompostos = () => {
    const C = parseFloat(jurosForm.capital_inicial);
    const i = parseFloat(jurosForm.taxa_juros) / 100;
    const t = parseInt(jurosForm.tempo);
    const aporteMensal = parseFloat(jurosForm.aporte_mensal);
    
    let evolucao = [];
    let saldoComAporte = C;
    let totalAportes = C;
    
    for (let ano = 0; ano <= t; ano++) {
      if (ano > 0) {
        saldoComAporte = saldoComAporte * (1 + i);
        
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
        totalInvestido: totalAportes,
        jurosAcumulados: saldoComAporte - totalAportes
      });
    }
    
    // Cálculo correto de juros simples
    // Se há aportes, não faz sentido comparar com juros simples tradicional
    // Melhor comparar com o total investido (sem juros)
    const jurosGanhos = saldoComAporte - totalAportes;
    
    setJurosResult({
      capitalInicial: C,
      taxaJuros: i * 100,
      tempo: t,
      aporteMensal: aporteMensal,
      montanteFinal: saldoComAporte,
      totalInvestido: totalAportes,
      jurosGanhos: jurosGanhos,
      evolucao: evolucao
    });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-2">
          💹 Calculadora de Juros Compostos
        </h1>
        <p className="text-gray-600 text-base sm:text-lg">Entenda e calcule o poder dos juros compostos</p>
      </div>

      <div className="card shadow-xl mb-8 bg-gradient-to-br from-green-50 to-blue-50">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">
          📚 Entenda a Fórmula
        </h2>
        
        <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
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

      {jurosResult && (
        <div className="space-y-6">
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

          <div className="card shadow-xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">⚖️ Comparação: Sem Juros vs Com Juros Compostos</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-700 mb-3">📊 Sem Juros (Total Investido)</h4>
                <p className="text-sm text-gray-600 mb-2">Capital Inicial + Aportes Mensais</p>
                <p className="text-2xl font-bold text-gray-600 mb-2">
                  {formatMoney(jurosResult.totalInvestido)}
                </p>
                <p className="text-sm text-gray-600">
                  Sem rendimento
                </p>
              </div>
              
              <div className="bg-green-50 p-6 rounded-lg">
                <h4 className="font-bold text-green-700 mb-3">📈 Com Juros Compostos</h4>
                <p className="text-sm text-gray-600 mb-2">M = C × (1 + i)<sup>t</sup> + Aportes</p>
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
                💰 Você ganha {formatMoney(jurosResult.jurosGanhos)} com juros compostos!
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Isso representa {((jurosResult.jurosGanhos / jurosResult.totalInvestido) * 100).toFixed(1)}% de retorno sobre o investido!
              </p>
            </div>
            
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>💡 Explicação:</strong><br/>
                • <strong>Sem Juros:</strong> Você investiu R$ {formatMoney(jurosResult.capitalInicial)} + R$ {formatMoney(jurosResult.aporteMensal)}/mês por {jurosResult.tempo} anos = R$ {formatMoney(jurosResult.totalInvestido)}<br/>
                • <strong>Com Juros Compostos:</strong> O dinheiro trabalha para você! Cada mês o saldo rende {jurosResult.taxaJuros}% ao ano<br/>
                • <strong>Resultado:</strong> Você termina com R$ {formatMoney(jurosResult.montanteFinal)} em vez de R$ {formatMoney(jurosResult.totalInvestido)}
              </p>
            </div>
          </div>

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
      )}
    </div>
  );
};

export default JurosCompostos;
