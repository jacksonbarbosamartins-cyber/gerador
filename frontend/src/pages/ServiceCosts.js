import React, { useEffect, useState } from "react";
import { api, formatMoney } from "../utils/api";

const ServiceCosts = ({ onUpdateDRE }) => {
  const [services, setServices] = useState([]);
  const [costs, setCosts] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [serviceCosts, setServiceCosts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ cost_id: "", portion: 0 });
  const [loading, setLoading] = useState(true);

  // Load services and costs
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [servicesRes, costsRes] = await Promise.all([
        api.getServices(),
        api.getCosts(),
      ]);
      setServices(servicesRes.data || []);
      setCosts(costsRes.data || []);
      if (servicesRes.data?.length > 0) setSelectedService(servicesRes.data[0].id);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load service costs whenever selectedService changes
  useEffect(() => {
    if (selectedService) loadServiceCosts();
  }, [selectedService]);

  const loadServiceCosts = async () => {
    if (!selectedService) return;
    try {
      const response = await api.getServiceCosts(selectedService);
      setServiceCosts(response.data || []);
      // Atualiza DRE automaticamente quando há custos
      if (onUpdateDRE) {
        const totalRateado = response.data?.reduce((sum, sc) => sum + (sc.portion || 0), 0) || 0;
        onUpdateDRE(selectedService, totalRateado);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        console.warn("Nenhum custo encontrado para este serviço");
        setServiceCosts([]);
      } else {
        console.error("Erro ao carregar custos do serviço:", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedService || !formData.cost_id) {
      alert("Selecione um serviço e um custo válido");
      return;
    }
    try {
      await api.createServiceCost({
        ...formData,
        service_id: selectedService,
      });
      setShowModal(false);
      setFormData({ cost_id: "", portion: 0 });
      loadServiceCosts();
      alert("Custo vinculado ao serviço com sucesso!");
    } catch (error) {
      console.error("Erro ao vincular custo:", error);
      alert("Erro ao vincular custo");
    }
  };

  if (loading) return <div className="text-center py-8">Carregando...</div>;
  if (services.length === 0)
    return (
      <div>
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          🔗 Custos por Serviços
        </h1>
        <div className="alert-info">
          <p>📄 Cadastre serviços primeiro na aba "Serviços".</p>
        </div>
      </div>
    );

  const totalCost = serviceCosts?.reduce((sum, sc) => sum + (sc.portion || 0), 0);
  const selectedServiceData = services.find((s) => s.id === selectedService) || {};

  return (
    <div>
      {/* Cabeçalho */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          🔗 Custos por Serviços
        </h1>
        <p className="text-gray-600">Vincule custos aos serviços para rateio</p>
      </div>

      {/* Seleção de serviço */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Selecionar Serviço</h2>
        <div className="flex gap-4 items-end">
          <div className="form-group flex-1 mb-0">
            <label>Serviço</label>
            <select
              value={selectedService || ""}
              onChange={(e) => setSelectedService(e.target.value)}
            >
              {services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.description} - {formatMoney(srv.value)}
                </option>
              ))}
            </select>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Vincular Custo
          </button>
        </div>
      </div>

      {/* Custos vinculados */}
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Custos Vinculados</h2>
          <div className="text-right">
            <p className="text-sm text-gray-600">Custo Total do Serviço</p>
            <p className="text-2xl font-bold text-red-600">{formatMoney(totalCost)}</p>
          </div>
        </div>

        {serviceCosts.length === 0 ? (
          <div className="alert-info">
            <p>📄 Nenhum custo vinculado a este serviço.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Custo</th>
                  <th>Porção Alocada</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {serviceCosts.map((sc) => (
                  <tr key={sc.id}>
                    <td className="font-semibold">{sc.cost_description}</td>
                    <td className="money">{formatMoney(sc.portion)}</td>
                    <td>{new Date(sc.created_at).toLocaleDateString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Análise de margem */}
      {selectedServiceData && totalCost > 0 && (
        <div className="card bg-blue-50">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📊 Análise de Margem</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Valor do Serviço</p>
              <p className="text-xl font-bold text-green-600">
                {formatMoney(selectedServiceData.value)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Custo Total</p>
              <p className="text-xl font-bold text-red-600">{formatMoney(totalCost)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Margem Bruta</p>
              <p className="text-xl font-bold text-blue-600">
                {formatMoney(selectedServiceData.value - totalCost)}
              </p>
              <p className="text-sm text-gray-600">
                (
                {(
                  ((selectedServiceData.value - totalCost) / selectedServiceData.value) *
                  100
                ).toFixed(2)}
                %)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              Vincular Custo ao Serviço
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="alert-info mb-4">
                <p className="font-semibold">
                  Serviço selecionado: {selectedServiceData?.description}
                </p>
              </div>

              <div className="form-group">
                <label>Custo *</label>
                <select
                  value={formData.cost_id}
                  onChange={(e) =>
                    setFormData({ ...formData, cost_id: e.target.value })
                  }
                  required
                >
                  <option value="">Selecione um custo...</option>
                  {costs.map((cost) => (
                    <option key={cost.id} value={cost.id}>
                      {cost.description} - {formatMoney(cost.amount)} ({cost.kind})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Porção a alocar (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.portion}
                  onChange={(e) =>
                    setFormData({ ...formData, portion: parseFloat(e.target.value) })
                  }
                  required
                />
              </div>

              <div className="flex gap-4">
                <button type="submit" className="btn-primary flex-1">
                  Vincular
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

export default ServiceCosts;
