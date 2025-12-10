import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Accounting = () => {
  const [view, setView] = useState('entries'); // entries, accounts, ledger, balance, razonetes, balanco
  const [accounts, setAccounts] = useState([]);
  const [entries, setEntries] = useState([]);
  const [trialBalance, setTrialBalance] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [ledger, setLedger] = useState(null);
  const [razonetes, setRazonetes] = useState(null);
  const [balanceSheet, setBalanceSheet] = useState(null);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [accountForm, setAccountForm] = useState({
    code: '',
    name: '',
    type: 'Ativo',
    category: 'Circulante'
  });
  
  const [entryForm, setEntryForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    debit_account_id: '',
    credit_account_id: '',
    amount: 0
  });

  useEffect(() => {
    loadData();
  }, [view]);

  const loadData = async () => {
    setLoading(true);
    try {
      const accountsRes = await api.getAccounts();
      setAccounts(accountsRes.data);
      
      if (view === 'entries') {
        const entriesRes = await api.getEntries();
        setEntries(entriesRes.data);
      } else if (view === 'balance') {
        const balanceRes = await api.getTrialBalance();
        setTrialBalance(balanceRes.data);
      } else if (view === 'balanco') {
        const balanceSheetRes = await api.getBalanceSheet();
        setBalanceSheet(balanceSheetRes.data);
      } else if (view === 'ledger' && selectedAccount) {
        const ledgerRes = await api.getLedger(selectedAccount);
        setLedger(ledgerRes.data);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      await api.createAccount(accountForm);
      setShowAccountModal(false);
      setAccountForm({ code: '', name: '', type: 'Ativo', category: 'Circulante' });
      loadData();
      alert('✅ Conta cadastrada com sucesso!');
    } catch (error) {
      console.error('Erro ao criar conta:', error);
      alert('❌ Erro ao cadastrar conta');
    }
  };

  const handleCreateEntry = async (e) => {
    e.preventDefault();
    try {
      await api.createEntry({
        ...entryForm,
        amount: parseFloat(entryForm.amount)
      });
      setShowEntryModal(false);
      setEntryForm({
        date: new Date().toISOString().split('T')[0],
        description: '',
        debit_account_id: '',
        credit_account_id: '',
        amount: 0
      });
      loadData();
      alert('✅ Lançamento cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar lançamento:', error);
      alert('❌ Erro ao cadastrar lançamento');
    }
  };

  const handleDeleteAccount = async (id) => {
    if (window.confirm('🗑️ Tem certeza que deseja deletar esta conta?')) {
      try {
        await api.deleteAccount(id);
        loadData();
        alert('✅ Conta deletada!');
      } catch (error) {
        console.error('Erro:', error);
        alert('❌ Erro ao deletar conta');
      }
    }
  };

  const handleDeleteEntry = async (id) => {
    if (window.confirm('🗑️ Tem certeza que deseja deletar este lançamento?')) {
      try {
        await api.deleteEntry(id);
        loadData();
        alert('✅ Lançamento deletado!');
      } catch (error) {
        console.error('Erro:', error);
        alert('❌ Erro ao deletar lançamento');
      }
    }
  };

  const handleViewLedger = async (accountId) => {
    setSelectedAccount(accountId);
    setView('ledger');
    try {
      const ledgerRes = await api.getLedger(accountId);
      setLedger(ledgerRes.data);
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  const loadRazonetes = async () => {
    setLoading(true);
    try {
      const accountsRes = await api.getAccounts();
      const entriesRes = await api.getEntries();
      
      const accountsData = accountsRes.data;
      const entriesData = entriesRes.data;
      
      // Criar estrutura de razonetes
      const razonetesData = {};
      
      accountsData.forEach(acc => {
        razonetesData[acc.id] = {
          account: acc,
          debits: [],
          credits: [],
          totalDebit: 0,
          totalCredit: 0,
          balance: 0
        };
      });
      
      // Preencher débitos e créditos
      entriesData.forEach(entry => {
        if (razonetesData[entry.debit_account_id]) {
          razonetesData[entry.debit_account_id].debits.push({
            date: entry.date,
            description: entry.description,
            amount: entry.amount,
            contraAccount: entry.credit_account_name
          });
          razonetesData[entry.debit_account_id].totalDebit += entry.amount;
        }
        
        if (razonetesData[entry.credit_account_id]) {
          razonetesData[entry.credit_account_id].credits.push({
            date: entry.date,
            description: entry.description,
            amount: entry.amount,
            contraAccount: entry.debit_account_name
          });
          razonetesData[entry.credit_account_id].totalCredit += entry.amount;
        }
      });
      
      // Calcular saldos
      Object.keys(razonetesData).forEach(accId => {
        const r = razonetesData[accId];
        const accType = r.account.type;
        
        // Natureza devedora: Ativo e Despesa
        if (accType === 'Ativo' || accType === 'Despesa') {
          r.balance = r.totalDebit - r.totalCredit;
        } else {
          // Natureza credora: Passivo, PL e Receita
          r.balance = r.totalCredit - r.totalDebit;
        }
      });
      
      setRazonetes(razonetesData);
    } catch (error) {
      console.error('Erro ao carregar razonetes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">⏳ Carregando...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-2">
          📒 Lançamentos Contábeis - Livro Razão
        </h1>
        <p className="text-gray-600 text-lg">Sistema de contabilidade com débito e crédito</p>
      </div>

      {/* Navegação entre views */}
      <div className="card mb-8 bg-gradient-to-r from-gray-50 to-blue-50 shadow-xl">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setView('entries')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              view === 'entries'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            📝 Lançamentos
          </button>
          <button
            onClick={() => setView('accounts')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              view === 'accounts'
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            📊 Plano de Contas
          </button>
          <button
            onClick={() => setView('balance')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              view === 'balance'
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            ⚖️ Balancete
          </button>
          <button
            onClick={() => { setView('razonetes'); loadRazonetes(); }}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              view === 'razonetes'
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            🧮 Razonetes
          </button>
          <button
            onClick={() => setView('balanco')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              view === 'balanco'
                ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            📊 Balanço Patrimonial
          </button>
          {view === 'ledger' && (
            <button
              onClick={() => setView('entries')}
              className="px-6 py-3 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300"
            >
              ← Voltar
            </button>
          )}
        </div>
      </div>

      {/* VIEW: Lançamentos */}
      {view === 'entries' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">📝 Diário de Lançamentos</h2>
            <button onClick={() => setShowEntryModal(true)} className="btn-primary shadow-lg flex items-center gap-2">
              ➕ Novo Lançamento
            </button>
          </div>

          <div className="card shadow-xl">
            {entries.length === 0 ? (
              <div className="alert-info">
                <p>📄 Nenhum lançamento registrado. Clique em "Novo Lançamento" para começar.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Histórico</th>
                      <th>Conta Débito</th>
                      <th>Conta Crédito</th>
                      <th>Valor</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry.id}>
                        <td>{new Date(entry.date).toLocaleDateString('pt-BR')}</td>
                        <td className="font-semibold text-gray-800">{entry.description}</td>
                        <td>
                          <span className="text-sm text-gray-600">{entry.debit_account_code}</span><br/>
                          <span className="font-semibold text-red-600">{entry.debit_account_name}</span>
                        </td>
                        <td>
                          <span className="text-sm text-gray-600">{entry.credit_account_code}</span><br/>
                          <span className="font-semibold text-green-600">{entry.credit_account_name}</span>
                        </td>
                        <td className="money font-bold text-blue-600">{formatMoney(entry.amount)}</td>
                        <td>
                          <button onClick={() => handleDeleteEntry(entry.id)} className="btn-danger">
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW: Plano de Contas */}
      {view === 'accounts' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">📊 Plano de Contas</h2>
            <button onClick={() => setShowAccountModal(true)} className="btn-primary shadow-lg flex items-center gap-2">
              ➕ Nova Conta
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {['Ativo', 'Passivo', 'Patrimônio Líquido', 'Receita', 'Despesa'].map((type) => {
              const accs = accounts.filter((a) => a.type === type);
              return (
                <div key={type} className="card shadow-xl">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">
                    {type === 'Ativo' && '💰'} {type === 'Passivo' && '📋'} 
                    {type === 'Patrimônio Líquido' && '🏦'} {type === 'Receita' && '💵'} 
                    {type === 'Despesa' && '💸'} {type}
                  </h3>
                  {accs.length === 0 ? (
                    <p className="text-gray-500 italic">Nenhuma conta cadastrada neste grupo</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table>
                        <thead>
                          <tr>
                            <th>Código</th>
                            <th>Nome</th>
                            <th>Categoria</th>
                            <th>Saldo</th>
                            <th>Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {accs.map((acc) => (
                            <tr key={acc.id}>
                              <td className="font-mono font-bold text-blue-600">{acc.code}</td>
                              <td className="font-semibold">{acc.name}</td>
                              <td><span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">{acc.category}</span></td>
                              <td className="money font-bold">{formatMoney(acc.balance || 0)}</td>
                              <td>
                                <div className="flex gap-2">
                                  <button onClick={() => handleViewLedger(acc.id)} className="btn-secondary px-3 py-1 text-sm">
                                    📖 Razão
                                  </button>
                                  <button onClick={() => handleDeleteAccount(acc.id)} className="btn-danger px-3 py-1 text-sm">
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
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW: Livro Razão */}
      {view === 'ledger' && ledger && (
        <div>
          <div className="card mb-6 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-xl">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">📖 Livro Razão</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Código</p>
                <p className="text-2xl font-mono font-bold text-blue-600">{ledger.account.code}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Nome da Conta</p>
                <p className="text-2xl font-bold text-gray-800">{ledger.account.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tipo</p>
                <p className="text-2xl font-bold text-purple-600">{ledger.account.type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Saldo Atual</p>
                <p className="text-3xl font-bold text-green-600">{formatMoney(ledger.final_balance)}</p>
              </div>
            </div>
          </div>

          <div className="card shadow-xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Movimentações</h3>
            {ledger.ledger.length === 0 ? (
              <div className="alert-info"><p>📄 Nenhuma movimentação nesta conta.</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Histórico</th>
                      <th>Conta Contrapartida</th>
                      <th>Débito</th>
                      <th>Crédito</th>
                      <th>Saldo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledger.ledger.map((item, idx) => (
                      <tr key={idx}>
                        <td>{new Date(item.date).toLocaleDateString('pt-BR')}</td>
                        <td className="font-semibold text-gray-800">{item.description}</td>
                        <td className="text-sm text-gray-600">{item.contra_account}</td>
                        <td className="money font-bold text-red-600">{item.debit > 0 ? formatMoney(item.debit) : '-'}</td>
                        <td className="money font-bold text-green-600">{item.credit > 0 ? formatMoney(item.credit) : '-'}</td>
                        <td className="money font-bold text-blue-600">{formatMoney(item.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW: Balancete */}
      {view === 'balance' && trialBalance && (
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-6">⚖️ Balancete de Verificação</h2>
          
          {['Ativo', 'Passivo', 'Patrimônio Líquido', 'Receita', 'Despesa'].map((type) => {
            const accs = trialBalance[type] || [];
            if (accs.length === 0) return null;
            
            return (
              <div key={type} className="card shadow-xl mb-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">{type}</h3>
                <div className="overflow-x-auto">
                  <table>
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Conta</th>
                        <th>Saldo Devedor</th>
                        <th>Saldo Credor</th>
                      </tr>
                    </thead>
                    <tbody>
                      {accs.map((acc) => (
                        <tr key={acc.id}>
                          <td className="font-mono font-bold">{acc.code}</td>
                          <td className="font-semibold">{acc.name}</td>
                          <td className="money text-red-600 font-bold">
                            {acc.debit_balance > 0 ? formatMoney(acc.debit_balance) : '-'}
                          </td>
                          <td className="money text-green-600 font-bold">
                            {acc.credit_balance > 0 ? formatMoney(acc.credit_balance) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

          <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-xl">
            <h3 className="text-2xl font-bold mb-4">Totais do Balancete</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm opacity-90">TOTAL DÉBITO</p>
                <p className="text-4xl font-bold">{formatMoney(trialBalance.total_debit)}</p>
              </div>
              <div>
                <p className="text-sm opacity-90">TOTAL CRÉDITO</p>
                <p className="text-4xl font-bold">{formatMoney(trialBalance.total_credit)}</p>
              </div>
            </div>
            <div className="mt-4 p-4 bg-white bg-opacity-20 rounded-lg">
              <p className="text-sm">
                {Math.abs(trialBalance.total_debit - trialBalance.total_credit) < 0.01 ? (
                  <span className="flex items-center gap-2">
                    ✅ <strong>Balancete FECHADO</strong> - Débitos = Créditos
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    ⚠️ <strong>Diferença:</strong> {formatMoney(Math.abs(trialBalance.total_debit - trialBalance.total_credit))}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: Razonetes (T-Accounts) */}
      {view === 'razonetes' && razonetes && (
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-6">🧮 Razonetes (Contas T)</h2>
          <p className="text-gray-600 mb-6">
            💡 <strong>Razonetes</strong> são representações em forma de "T" que mostram débitos à esquerda e créditos à direita de cada conta.
          </p>
          
          {Object.keys(razonetes).length === 0 ? (
            <div className="alert-info">
              <p>📄 Nenhuma conta cadastrada ainda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Object.values(razonetes).map((r) => {
                const isAssetOrExpense = r.account.type === 'Ativo' || r.account.type === 'Despesa';
                const debitColor = isAssetOrExpense ? 'text-green-600' : 'text-red-600';
                const creditColor = isAssetOrExpense ? 'text-red-600' : 'text-green-600';
                
                return (
                  <div key={r.account.id} className="card shadow-xl bg-gradient-to-br from-gray-50 to-blue-50">
                    {/* Cabeçalho da Conta */}
                    <div className="text-center mb-4 pb-4 border-b-2 border-gray-300">
                      <div className="text-sm text-gray-600 font-mono">{r.account.code}</div>
                      <div className="text-xl font-bold text-gray-800">{r.account.name}</div>
                      <div className="text-sm text-purple-600">
                        {r.account.type} • {r.account.category}
                      </div>
                    </div>
                    
                    {/* Razonete em formato T */}
                    <div className="grid grid-cols-2 gap-0 border-2 border-gray-400 rounded-lg overflow-hidden bg-white">
                      {/* Lado DÉBITO (Esquerda) */}
                      <div className="border-r-2 border-gray-400 p-3">
                        <div className={`text-center font-bold text-sm mb-2 pb-2 border-b ${debitColor}`}>
                          DÉBITO
                        </div>
                        <div className="space-y-1 max-h-48 overflow-y-auto">
                          {r.debits.length === 0 ? (
                            <p className="text-xs text-gray-400 italic text-center py-2">Sem lançamentos</p>
                          ) : (
                            r.debits.map((d, idx) => (
                              <div key={idx} className="text-xs border-b border-gray-200 pb-1">
                                <div className="text-gray-600 truncate" title={d.description}>
                                  {d.description}
                                </div>
                                <div className={`font-bold ${debitColor}`}>
                                  {formatMoney(d.amount)}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                        <div className={`mt-3 pt-2 border-t-2 border-gray-400 font-bold text-sm ${debitColor}`}>
                          Total: {formatMoney(r.totalDebit)}
                        </div>
                      </div>
                      
                      {/* Lado CRÉDITO (Direita) */}
                      <div className="p-3">
                        <div className={`text-center font-bold text-sm mb-2 pb-2 border-b ${creditColor}`}>
                          CRÉDITO
                        </div>
                        <div className="space-y-1 max-h-48 overflow-y-auto">
                          {r.credits.length === 0 ? (
                            <p className="text-xs text-gray-400 italic text-center py-2">Sem lançamentos</p>
                          ) : (
                            r.credits.map((c, idx) => (
                              <div key={idx} className="text-xs border-b border-gray-200 pb-1">
                                <div className="text-gray-600 truncate" title={c.description}>
                                  {c.description}
                                </div>
                                <div className={`font-bold ${creditColor}`}>
                                  {formatMoney(c.amount)}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                        <div className={`mt-3 pt-2 border-t-2 border-gray-400 font-bold text-sm ${creditColor}`}>
                          Total: {formatMoney(r.totalCredit)}
                        </div>
                      </div>
                    </div>
                    
                    {/* Saldo Final */}
                    <div className="mt-4 p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-center">
                      <div className="text-sm opacity-90">SALDO FINAL</div>
                      <div className="text-2xl font-bold">
                        {formatMoney(Math.abs(r.balance))}
                      </div>
                      <div className="text-xs mt-1">
                        {r.balance > 0 ? (
                          <span>✅ Saldo {isAssetOrExpense ? 'Devedor' : 'Credor'}</span>
                        ) : r.balance < 0 ? (
                          <span>⚠️ Saldo {isAssetOrExpense ? 'Credor' : 'Devedor'}</span>
                        ) : (
                          <span>➖ Saldo Zero</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW: Balanço Patrimonial */}
      {view === 'balanco' && balanceSheet && (
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-6">📊 Balanço Patrimonial</h2>
          <p className="text-gray-600 mb-6">
            💡 <strong>Balanço Patrimonial</strong> demonstra a posição financeira em um determinado momento, mostrando Ativos, Passivos e Patrimônio Líquido.
          </p>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* LADO ESQUERDO - ATIVO */}
            <div>
              <div className="card shadow-xl bg-gradient-to-br from-green-50 to-blue-50">
                <h3 className="text-2xl font-bold text-green-700 mb-4 pb-3 border-b-2 border-green-300">
                  💰 ATIVO
                </h3>
                
                {/* Ativo Circulante */}
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Ativo Circulante
                  </h4>
                  {balanceSheet.ativo.circulante.length === 0 ? (
                    <p className="text-sm text-gray-500 italic ml-4">Nenhuma conta</p>
                  ) : (
                    <div className="space-y-2 ml-4">
                      {balanceSheet.ativo.circulante.map((acc) => (
                        <div key={acc.id} className="flex justify-between items-center py-2 border-b border-gray-200">
                          <div>
                            <span className="text-xs text-gray-500 font-mono">{acc.code}</span>
                            <span className="ml-2 text-sm font-semibold text-gray-700">{acc.name}</span>
                          </div>
                          <span className="text-sm font-bold text-green-600">{formatMoney(acc.valor)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Ativo Não Circulante */}
                <div className="mb-4">
                  <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-700 rounded-full"></span>
                    Ativo Não Circulante
                  </h4>
                  {balanceSheet.ativo.nao_circulante.length === 0 ? (
                    <p className="text-sm text-gray-500 italic ml-4">Nenhuma conta</p>
                  ) : (
                    <div className="space-y-2 ml-4">
                      {balanceSheet.ativo.nao_circulante.map((acc) => (
                        <div key={acc.id} className="flex justify-between items-center py-2 border-b border-gray-200">
                          <div>
                            <span className="text-xs text-gray-500 font-mono">{acc.code}</span>
                            <span className="ml-2 text-sm font-semibold text-gray-700">{acc.name}</span>
                          </div>
                          <span className="text-sm font-bold text-green-700">{formatMoney(acc.valor)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Total Ativo */}
                <div className="mt-6 pt-4 border-t-4 border-green-600 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold">TOTAL DO ATIVO</span>
                    <span className="text-2xl font-bold">{formatMoney(balanceSheet.ativo.total)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* LADO DIREITO - PASSIVO + PATRIMÔNIO LÍQUIDO */}
            <div className="space-y-6">
              {/* PASSIVO */}
              <div className="card shadow-xl bg-gradient-to-br from-red-50 to-orange-50">
                <h3 className="text-2xl font-bold text-red-700 mb-4 pb-3 border-b-2 border-red-300">
                  📋 PASSIVO
                </h3>
                
                {/* Passivo Circulante */}
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    Passivo Circulante
                  </h4>
                  {balanceSheet.passivo.circulante.length === 0 ? (
                    <p className="text-sm text-gray-500 italic ml-4">Nenhuma conta</p>
                  ) : (
                    <div className="space-y-2 ml-4">
                      {balanceSheet.passivo.circulante.map((acc) => (
                        <div key={acc.id} className="flex justify-between items-center py-2 border-b border-gray-200">
                          <div>
                            <span className="text-xs text-gray-500 font-mono">{acc.code}</span>
                            <span className="ml-2 text-sm font-semibold text-gray-700">{acc.name}</span>
                          </div>
                          <span className="text-sm font-bold text-red-600">{formatMoney(acc.valor)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Passivo Não Circulante */}
                <div className="mb-4">
                  <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-red-700 rounded-full"></span>
                    Passivo Não Circulante
                  </h4>
                  {balanceSheet.passivo.nao_circulante.length === 0 ? (
                    <p className="text-sm text-gray-500 italic ml-4">Nenhuma conta</p>
                  ) : (
                    <div className="space-y-2 ml-4">
                      {balanceSheet.passivo.nao_circulante.map((acc) => (
                        <div key={acc.id} className="flex justify-between items-center py-2 border-b border-gray-200">
                          <div>
                            <span className="text-xs text-gray-500 font-mono">{acc.code}</span>
                            <span className="ml-2 text-sm font-semibold text-gray-700">{acc.name}</span>
                          </div>
                          <span className="text-sm font-bold text-red-700">{formatMoney(acc.valor)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Total Passivo */}
                <div className="mt-4 pt-3 border-t-2 border-red-400">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-bold text-gray-800">Total do Passivo</span>
                    <span className="text-lg font-bold text-red-700">{formatMoney(balanceSheet.passivo.total)}</span>
                  </div>
                </div>
              </div>
              
              {/* PATRIMÔNIO LÍQUIDO */}
              <div className="card shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50">
                <h3 className="text-2xl font-bold text-blue-700 mb-4 pb-3 border-b-2 border-blue-300">
                  🏦 PATRIMÔNIO LÍQUIDO
                </h3>
                
                {balanceSheet.patrimonio_liquido.contas.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">Nenhuma conta</p>
                ) : (
                  <div className="space-y-2">
                    {balanceSheet.patrimonio_liquido.contas.map((acc) => (
                      <div key={acc.id} className="flex justify-between items-center py-2 border-b border-gray-200">
                        <div>
                          <span className="text-xs text-gray-500 font-mono">{acc.code}</span>
                          <span className="ml-2 text-sm font-semibold text-gray-700">{acc.name}</span>
                        </div>
                        <span className="text-sm font-bold text-blue-600">{formatMoney(acc.valor)}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Total PL */}
                <div className="mt-4 pt-3 border-t-2 border-blue-400">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-bold text-gray-800">Total do Patrimônio Líquido</span>
                    <span className="text-lg font-bold text-blue-700">{formatMoney(balanceSheet.patrimonio_liquido.total)}</span>
                  </div>
                </div>
              </div>
              
              {/* TOTAL PASSIVO + PL */}
              <div className="bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg p-4 shadow-xl">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">TOTAL PASSIVO + PL</span>
                  <span className="text-2xl font-bold">{formatMoney(balanceSheet.total_passivo_pl)}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Verificação da Equação Contábil */}
          <div className="card mt-6 shadow-xl">
            <h3 className="text-xl font-bold text-gray-800 mb-4">⚖️ Equação Fundamental da Contabilidade</h3>
            <div className="bg-gradient-to-r from-purple-100 to-blue-100 p-6 rounded-lg">
              <div className="text-center text-2xl font-bold text-gray-800">
                ATIVO = PASSIVO + PATRIMÔNIO LÍQUIDO
              </div>
              <div className="text-center mt-4 text-xl">
                <span className="text-green-700 font-bold">{formatMoney(balanceSheet.ativo.total)}</span>
                <span className="mx-4">=</span>
                <span className="text-red-700 font-bold">{formatMoney(balanceSheet.passivo.total)}</span>
                <span className="mx-2">+</span>
                <span className="text-blue-700 font-bold">{formatMoney(balanceSheet.patrimonio_liquido.total)}</span>
              </div>
              <div className="text-center mt-4">
                {Math.abs(balanceSheet.ativo.total - balanceSheet.total_passivo_pl) < 0.01 ? (
                  <span className="text-green-600 font-bold text-lg flex items-center justify-center gap-2">
                    ✅ Balanço FECHADO - Equação contábil está correta!
                  </span>
                ) : (
                  <span className="text-red-600 font-bold text-lg flex items-center justify-center gap-2">
                    ⚠️ Diferença: {formatMoney(Math.abs(balanceSheet.ativo.total - balanceSheet.total_passivo_pl))}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Nova Conta */}
      {showAccountModal && (
        <div className="modal-overlay" onClick={() => setShowAccountModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
              <span className="text-4xl">➕</span> Nova Conta Contábil
            </h2>
            <form onSubmit={handleCreateAccount}>
              <div className="form-group">
                <label>🔢 Código *</label>
                <input type="text" value={accountForm.code} onChange={(e) => setAccountForm({ ...accountForm, code: e.target.value })} required placeholder="Ex: 1.1.01" />
              </div>
              <div className="form-group">
                <label>📝 Nome da Conta *</label>
                <input type="text" value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} required placeholder="Ex: Caixa" />
              </div>
              <div className="form-group">
                <label>📊 Tipo *</label>
                <select value={accountForm.type} onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value })}>
                  <option value="Ativo">Ativo</option>
                  <option value="Passivo">Passivo</option>
                  <option value="Patrimônio Líquido">Patrimônio Líquido</option>
                  <option value="Receita">Receita</option>
                  <option value="Despesa">Despesa</option>
                </select>
              </div>
              <div className="form-group">
                <label>🏷️ Categoria *</label>
                <select value={accountForm.category} onChange={(e) => setAccountForm({ ...accountForm, category: e.target.value })}>
                  <option value="Circulante">Circulante</option>
                  <option value="Não Circulante">Não Circulante</option>
                  <option value="Imobilizado">Imobilizado</option>
                  <option value="Operacional">Operacional</option>
                </select>
              </div>
              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">✅ Salvar</button>
                <button type="button" onClick={() => setShowAccountModal(false)} className="btn-secondary flex-1">❌ Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Novo Lançamento */}
      {showEntryModal && (
        <div className="modal-overlay" onClick={() => setShowEntryModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
              <span className="text-4xl">➕</span> Novo Lançamento Contábil
            </h2>
            
            {accounts.length === 0 ? (
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 mb-4">
                <p className="text-lg font-bold text-gray-800 mb-3">⚠️ Nenhuma conta cadastrada!</p>
                <p className="text-gray-700 mb-4">
                  Para fazer lançamentos contábeis, você precisa primeiro cadastrar as contas no <strong>Plano de Contas</strong>.
                </p>
                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => {
                      setShowEntryModal(false);
                      setView('accounts');
                      setShowAccountModal(true);
                    }}
                    className="btn-primary"
                  >
                    📊 Cadastrar Primeira Conta
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowEntryModal(false)}
                    className="btn-secondary"
                  >
                    ❌ Fechar
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateEntry}>
                <div className="form-group">
                  <label>📅 Data *</label>
                  <input type="date" value={entryForm.date} onChange={(e) => setEntryForm({ ...entryForm, date: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>📝 Histórico *</label>
                  <input 
                    type="text" 
                    value={entryForm.description} 
                    onChange={(e) => setEntryForm({ ...entryForm, description: e.target.value })} 
                    required 
                    placeholder="Ex: Recebimento de vendas" 
                  />
                </div>
                <div className="form-group">
                  <label>📉 Conta DÉBITO * (Origem/Aplicação)</label>
                  <select 
                    value={entryForm.debit_account_id} 
                    onChange={(e) => setEntryForm({ ...entryForm, debit_account_id: e.target.value })} 
                    required
                    className="text-lg"
                  >
                    <option value="">Selecione a conta de débito...</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.code} - {acc.name} ({acc.type})
                      </option>
                    ))}
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    💡 Débito: aumenta Ativo e Despesa / diminui Passivo e Receita
                  </p>
                </div>
                <div className="form-group">
                  <label>📈 Conta CRÉDITO * (Destino/Origem)</label>
                  <select 
                    value={entryForm.credit_account_id} 
                    onChange={(e) => setEntryForm({ ...entryForm, credit_account_id: e.target.value })} 
                    required
                    className="text-lg"
                  >
                    <option value="">Selecione a conta de crédito...</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.code} - {acc.name} ({acc.type})
                      </option>
                    ))}
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    💡 Crédito: aumenta Passivo e Receita / diminui Ativo e Despesa
                  </p>
                </div>
                <div className="form-group">
                  <label>💰 Valor (R$) *</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0.01"
                    value={entryForm.amount || ''} 
                    onChange={(e) => setEntryForm({ ...entryForm, amount: parseFloat(e.target.value) || 0 })} 
                    required 
                    placeholder="Digite o valor do lançamento" 
                  />
                </div>
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <p className="text-sm text-gray-700">
                    <strong>💡 Método das Partidas Dobradas:</strong> Todo lançamento afeta pelo menos duas contas. O valor debitado SEMPRE é igual ao valor creditado.
                  </p>
                  <p className="text-xs text-gray-600 mt-2">
                    <strong>Exemplos:</strong><br/>
                    • Venda à vista: Débito Caixa / Crédito Receita de Vendas<br/>
                    • Compra a prazo: Débito Despesa / Crédito Fornecedores<br/>
                    • Pagamento conta: Débito Fornecedores / Crédito Banco
                  </p>
                </div>
                <div className="flex gap-4">
                  <button type="submit" className="btn-primary flex-1">✅ Lançar</button>
                  <button type="button" onClick={() => setShowEntryModal(false)} className="btn-secondary flex-1">❌ Cancelar</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounting;
