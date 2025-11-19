import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

// ==== Produtos =====
export const getProducts = () => apiClient.get("/products");
export const createProduct = (data) => apiClient.post("/products", data);
export const deleteProduct = (id) => apiClient.delete(`/products/${id}`);

// ==== Vendas =====
export const getSales = () => apiClient.get("/sales");
export const createSale = (data) => apiClient.post("/sales", data);

// ==== Funcionários =====
export const getEmployees = () => apiClient.get("/employees");
export const createEmployee = (data) => apiClient.post("/employees", data);
export const deleteEmployee = (id) => apiClient.delete(`/employees/${id}`);

// ==== Serviços =====
export const getServices = () => apiClient.get("/services");
export const createService = (data) => apiClient.post("/services", data);
export const deleteService = (id) => apiClient.delete(`/services/${id}`);

// ==== Custos =====
export const getCosts = () => apiClient.get("/costs");
export const createCost = (data) => apiClient.post("/costs", data);
export const deleteCost = (id) => apiClient.delete(`/costs/${id}`);

// ==== DRE =====
export const getDRE = () => apiClient.get("/dre");
export const getConfig = () => apiClient.get("/config");
export const updateConfig = (data) => apiClient.post("/config", data);

// ==== utils =====
export const formatMoney = (value) => {
  if (typeof value !== "number" || isNaN(value)) value = 0;
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
};

export const api = {
  getProducts,
  createProduct,
  deleteProduct,
  getSales,
  createSale,
  getEmployees,
  createEmployee,
  deleteEmployee,
  getServices,
  createService,
  deleteService,
  getCosts,
  createCost,
  deleteCost,
  getDRE,
  getConfig,
  updateConfig,
  formatMoney,
};
