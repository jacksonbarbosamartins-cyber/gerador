import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const NotasFiscais = () => {
  const [notas, setNotas] = useState([]);
  const [tipoNota, setTipoNota] = useState('servico_prestado');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [notaForm, setNotaForm] = useState({
    tipo: 'servico_prestado',
    nome_cliente: '',
    cpf_cnpj: '',
    endereco: '',
    descricao: '',
    valor_total: 0,
    iss: 0,
    cofins: 0,
    pis: 0,
    ir: 0,
    csll: 0,
    inss: 0,
    observacoes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getNotasFiscais();
      setNotas(res.data);
    } catch (error) {
      console.error('Erro ao carregar notas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createNotaFiscal({
        ...notaForm,
        valor_total: parseFloat(notaForm.valor_total),
        iss: parseFloat(notaForm.iss) || 0,
        cofins: parseFloat(notaForm.cofins) || 0,
        pis: parseFloat(notaForm.pis) || 0,
        ir: parseFloat(notaForm.ir) || 0,
        csll: parseFloat(notaForm.csll) || 0,
        inss: parseFloat(notaForm.inss) || 0
      });
      setShowModal(false);
      resetForm();
      loadData();
      alert('✅ Nota Fiscal emitida com sucesso!');
    } catch (error) {
      console.error('Erro ao emitir nota:', error);
      alert('❌ Erro ao emitir nota fiscal');
    }
  };

  const resetForm = () => {
    setNotaForm({
      tipo: tipoNota,
      nome_cliente: '',
      cpf_cnpj: '',
      endereco: '',
      descricao: '',
      valor_total: 0,
      iss: 0,
      cofins: 0,
      pis: 0,
      ir: 0,
      csll: 0,
      inss: 0,
      observacoes: ''
    });
  };

  const handleDownloadPDF = (notaId, numero) => {
    window.open(`${process.env.REACT_APP_BACKEND_URL}/api/notas-fiscais/${notaId}/pdf`, '_blank');
  };

  const handleDelete = async (id) => {
    if (window.confirm('🗑️ Tem certeza que deseja deletar esta nota fiscal?')) {
      try {
        await api.deleteNotaFiscal(id);
        loadData();
        alert('✅ Nota fiscal deletada!');
      } catch (error) {
        alert('❌ Erro ao deletar nota fiscal');
      }
    }
  };

  const tiposNota = [
    { value: 'servico_prestado', label: '📝 Serviço Prestado', color: 'blue' },
    { value: 'servico_tomado', label: '📥 Serviço Tomado', color: 'purple' },
    { value: 'compra', label: '🛒 Nota de Compra', color: 'orange' },
    { value: 'venda', label: '💰 Nota de Venda', color: 'green' }
  ];

  const getTipoInfo = (tipo) => {
    return tiposNota.find(t => t.value === tipo) || tiposNota[0];
  };

  if (loading) {
    return <div className="text-center py-8">⏳ Carregando...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
          📄 Emissão de Notas Fiscais
        </h1>
        <p className="text-gray-600 text-base sm:text-lg">Serviços, Compras e Vendas</p>
      </div>

      {/* Tipos de Nota */}
      <div className="card mb-8 shadow-xl bg-gradient-to-r from-blue-50 to-green-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Selecione o Tipo de Nota</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {tiposNota.map((tipo) => (
            <button
              key={tipo.value}
              onClick={() => {
                setTipoNota(tipo.value);
                setNotaForm({ ...notaForm, tipo: tipo.value });
                setShowModal(true);
              }}
              className={`p-6 rounded-lg border-2 transition-all hover:shadow-lg bg-white hover:scale-105 border-${tipo.color}-300 hover:border-${tipo.color}-500`}
            >
              <div className="text-4xl mb-2">{tipo.label.split(' ')[0]}</div>
              <div className="font-semibold text-gray-800">{tipo.label.substring(tipo.label.indexOf(' ') + 1)}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Notas Emitidas */}
      <div className="card shadow-xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">📋 Notas Fiscais Emitidas</h2>
        {notas.length === 0 ? (
          <div className="alert-info">
            <p>📄 Nenhuma nota fiscal emitida ainda. Clique em um tipo acima para começar.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Tipo</th>
                  <th>Cliente/Fornecedor</th>
                  <th>Data</th>
                  <th>Valor Total</th>
                  <th>Valor Líquido</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {notas.map((nota) => {
                  const tipoInfo = getTipoInfo(nota.tipo);
                  const totalImpostos = (nota.iss || 0) + (nota.cofins || 0) + (nota.pis || 0) + 
                                       (nota.ir || 0) + (nota.csll || 0) + (nota.inss || 0);
                  const valorLiquido = nota.valor_total - totalImpostos;
                  
                  return (
                    <tr key={nota.id}>
                      <td className="font-bold">#{nota.numero}</td>
                      <td>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold bg-${tipoInfo.color}-100 text-${tipoInfo.color}-800`}>
                          {tipoInfo.label}
                        </span>
                      </td>
                      <td>{nota.nome_cliente}</td>
                      <td>{nota.data_emissao}</td>
                      <td className="money font-bold">{formatMoney(nota.valor_total)}</td>
                      <td className="money text-green-600 font-bold">{formatMoney(valorLiquido)}</td>
                      <td>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleDownloadPDF(nota.id, nota.numero)}
                            className="btn-secondary px-3 py-1 text-sm"
                            title="Baixar PDF"
                          >
                            📥 PDF
                          </button>
                          <button 
                            onClick={() => handleDelete(nota.id)}
                            className="btn-danger px-3 py-1 text-sm"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nova Nota */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">
              {getTipoInfo(tipoNota).label}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group md:col-span-2">
                  <label>{notaForm.tipo === 'servico_prestado' || notaForm.tipo === 'venda' ? 'Cliente' : 'Fornecedor'} *</label>
                  <input
                    type="text"
                    value={notaForm.nome_cliente}
                    onChange={(e) => setNotaForm({ ...notaForm, nome_cliente: e.target.value })}
                    required
                    placeholder="Nome ou Razão Social"
                  />
                </div>

                <div className="form-group">
                  <label>CPF/CNPJ *</label>
                  <input
                    type="text"
                    value={notaForm.cpf_cnpj}
                    onChange={(e) => setNotaForm({ ...notaForm, cpf_cnpj: e.target.value })}
                    required
                    placeholder="000.000.000-00"
                  />
                </div>

                <div className="form-group">
                  <label>Valor Total (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={notaForm.valor_total}
                    onChange={(e) => setNotaForm({ ...notaForm, valor_total: e.target.value })}
                    required
                    placeholder="1000.00"
                  />
                </div>

                <div className="form-group md:col-span-2">
                  <label>Endereço *</label>
                  <input
                    type="text"
                    value={notaForm.endereco}
                    onChange={(e) => setNotaForm({ ...notaForm, endereco: e.target.value })}
                    required
                    placeholder="Rua, Número - Bairro - Cidade/UF"
                  />
                </div>

                <div className="form-group md:col-span-2">
                  <label>Descrição dos Serviços/Produtos *</label>
                  <textarea
                    value={notaForm.descricao}
                    onChange={(e) => setNotaForm({ ...notaForm, descricao: e.target.value })}
                    required
                    rows="4"
                    placeholder="Descreva os serviços prestados ou produtos vendidos..."
                  />
                </div>
              </div>

              {/* Impostos */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-lg font-bold text-gray-800 mb-4">💰 Impostos (Opcional)</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="form-group">
                    <label>ISS (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={notaForm.iss}
                      onChange={(e) => setNotaForm({ ...notaForm, iss: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="form-group">
                    <label>COFINS (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={notaForm.cofins}
                      onChange={(e) => setNotaForm({ ...notaForm, cofins: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="form-group">
                    <label>PIS (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={notaForm.pis}
                      onChange={(e) => setNotaForm({ ...notaForm, pis: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="form-group">
                    <label>IR (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={notaForm.ir}
                      onChange={(e) => setNotaForm({ ...notaForm, ir: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="form-group">
                    <label>CSLL (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={notaForm.csll}
                      onChange={(e) => setNotaForm({ ...notaForm, csll: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="form-group">
                    <label>INSS (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={notaForm.inss}
                      onChange={(e) => setNotaForm({ ...notaForm, inss: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              <div className="form-group mt-4">
                <label>Observações</label>
                <textarea
                  value={notaForm.observacoes}
                  onChange={(e) => setNotaForm({ ...notaForm, observacoes: e.target.value })}
                  rows="3"
                  placeholder="Informações adicionais (opcional)"
                />
              </div>

              <div className="flex gap-4 mt-6">
                <button type="submit" className="btn-primary flex-1">✅ Emitir Nota Fiscal</button>
                <button 
                  type="button" 
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="btn-secondary flex-1"
                >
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

export default NotasFiscais;
