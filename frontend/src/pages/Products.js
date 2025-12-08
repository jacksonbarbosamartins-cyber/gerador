import React, { useEffect, useState } from 'react';
import { api, formatMoney } from '../utils/api';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [services, setServices] = useState([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [productForm, setProductForm] = useState({
    description: '',
    quantity: 0,
    unit_value: 0,
  });
  const [saleForm, setSaleForm] = useState({
    kind: 'Produto',
    ref_id: '',
    qty: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, salesRes, servicesRes] = await Promise.all([
        api.getProducts(),
        api.getSales(),
        api.getServices(),
      ]);
      setProducts(productsRes.data);
      setSales(salesRes.data);
      setServices(servicesRes.data);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createProduct(productForm);
      setShowProductModal(false);
      setProductForm({ description: '', quantity: 0, unit_value: 0 });
      loadData();
      alert('Produto cadastrado com sucesso!');
    } catch (error) {
      if (error.response?.status === 405) {
        alert("❌ Criação de produtos não permitida pelo backend!");
      } else {
        console.error('Erro ao criar produto:', error);
        alert('Erro ao cadastrar produto');
      }
    }
  };

  const handleSaleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createSale(saleForm);
      setShowSaleModal(false);
      setSaleForm({ kind: 'Produto', ref_id: '', qty: 1, total: 0 });
      loadData();
      alert('Venda registrada com sucesso!');
    } catch (error) {
      if (error.response?.status === 405) {
        alert("❌ Registro de vendas não permitido pelo backend!");
      } else {
        console.error('Erro ao registrar venda:', error);
        alert('Erro ao registrar venda');
      }
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este produto?')) {
      try {
        await api.deleteProduct(id);
        loadData();
        alert('Produto deletado com sucesso!');
      } catch (error) {
        alert("❌ Exclusão de produto não permitida!");
        console.error('Erro ao deletar produto:', error);
      }
    }
  };

  const handleDeleteSale = async (id) => {
    if (window.confirm('🗑️ Tem certeza que deseja deletar esta venda?')) {
      try {
        await api.deleteSale(id);
        loadData();
        alert('✅ Venda deletada com sucesso!');
      } catch (error) {
        alert("❌ Erro ao deletar venda!");
        console.error('Erro ao deletar venda:', error);
      }
    }
  };

  const handleSaleKindChange = (kind) => {
    setSaleForm({ ...saleForm, kind, ref_id: '', qty: 1, total: 0 });
  };

  const handleRefChange = (ref_id) => {
    const items = saleForm.kind === 'Produto' ? products : services;
    const item = items.find((i) => i.id === ref_id);
    const price = saleForm.kind === 'Produto' ? item?.unit_value || 0 : item?.value || 0;
    setSaleForm({
      ...saleForm,
      ref_id,
      total: price * saleForm.qty,
    });
  };

  const handleQtyChange = (qty) => {
    const items = saleForm.kind === 'Produto' ? products : services;
    const item = items.find((i) => i.id === saleForm.ref_id);
    const price = saleForm.kind === 'Produto' ? item?.unit_value || 0 : item?.value || 0;
    setSaleForm({
      ...saleForm,
      qty,
      total: price * qty,
    });
  };

  if (loading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">🛒 Produtos e Vendas</h1>
        <p className="text-gray-600">Gerencie produtos e registre vendas</p>
      </div>

      {/* Produtos */}
      <div className="card mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Produtos Cadastrados</h2>
          <button onClick={() => setShowProductModal(true)} className="btn-primary">
            + Novo Produto
          </button>
        </div>

        {products.length === 0 ? (
          <div className="alert-info">
            <p>📄 Nenhum produto cadastrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Quantidade</th>
                  <th>Valor Unitário</th>
                  <th>Valor Total</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod.id}>
                    <td className="font-semibold">{prod.description}</td>
                    <td>{prod.quantity}</td>
                    <td className="money">{formatMoney(prod.unit_value)}</td>
                    <td className="money">{formatMoney(prod.quantity * prod.unit_value)}</td>
                    <td>
                      <button onClick={() => handleDeleteProduct(prod.id)} className="btn-danger">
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

      {/* Vendas */}
      <div className="card mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Registrar Venda</h2>
          <button onClick={() => setShowSaleModal(true)} className="btn-primary">
            + Nova Venda
          </button>
        </div>

        {sales.length === 0 ? (
          <div className="alert-info">
            <p>📄 Nenhuma venda registrada.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Quantidade</th>
                  <th>Total</th>
                  <th>Data</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id}>
                    <td>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          sale.kind === 'Produto'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {sale.kind}
                      </span>
                    </td>
                    <td>{sale.qty}</td>
                    <td className="money">{formatMoney(sale.total)}</td>
                    <td>{new Date(sale.created_at).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <button onClick={() => handleDeleteSale(sale.id)} className="btn-danger">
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

      {/* Modal de produto */}
      {showProductModal && (
        <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Novo Produto</h2>
            <form onSubmit={handleProductSubmit}>
              <div className="form-group">
                <label>Descrição *</label>
                <input
                  type="text"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Quantidade em Estoque</label>
                <input
                  type="number"
                  value={productForm.quantity}
                  onChange={(e) => setProductForm({ ...productForm, quantity: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div className="form-group">
                <label>Valor Unitário (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={productForm.unit_value}
                  onChange={(e) => setProductForm({ ...productForm, unit_value: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>

              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">Salvar</button>
                <button type="button" onClick={() => setShowProductModal(false)} className="btn-secondary flex-1">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de venda */}
      {showSaleModal && (
        <div className="modal-overlay" onClick={() => setShowSaleModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Nova Venda</h2>
            <form onSubmit={handleSaleSubmit}>
              <div className="form-group">
                <label>Tipo *</label>
                <select value={saleForm.kind} onChange={(e) => handleSaleKindChange(e.target.value)}>
                  <option value="Produto">Produto</option>
                  <option value="Serviço">Serviço</option>
                </select>
              </div>

              <div className="form-group">
                <label>{saleForm.kind === 'Produto' ? 'Produto' : 'Serviço'} *</label>
                <select
                  value={saleForm.ref_id}
                  onChange={(e) => handleRefChange(e.target.value)}
                  required
                >
                  <option value="">Selecione...</option>
                  {(saleForm.kind === 'Produto' ? products : services).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.description} - {formatMoney(item.value || item.unit_value)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Quantidade *</label>
                <input
                  type="number"
                  min="1"
                  value={saleForm.qty}
                  onChange={(e) => handleQtyChange(parseInt(e.target.value) || 1)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Total</label>
                <div className="text-2xl font-bold text-green-600">{formatMoney(saleForm.total)}</div>
              </div>

              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1" disabled={!saleForm.ref_id}>
                  Registrar Venda
                </button>
                <button type="button" onClick={() => setShowSaleModal(false)} className="btn-secondary flex-1">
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

export default Products;
