import axios from "axios";

// ✅ Garante URL backend válida e evita undefined
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000";
const API = `${BACKEND_URL}/api`;

// ✅ Cria uma instância padrão do axios com interceptors e timeout
const axiosInstance = axios.create({
  baseURL: API,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// ✅ Log automático de erros no console (melhor que “Script error” silencioso)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("❌ API Error:", error?.response?.status, error?.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ======================
// API METHODS
// ======================
export const api = {
  // Employees
  getEmployees: () => axiosInstance.get("/employees"),
  createEmployee: (data) => axiosInstance.post("/employees", data),
  updateEmployee: (id, data) => axiosInstance.put(`/employees/${id}`, data),
  deleteEmployee: (id) => axiosInstance.delete(`/employees/${id}`),
  getEmployee: (id) => axiosInstance.get(`/employees/${id}`),

  // Services
  getServices: () => axiosInstance.get("/services"),
  createService: (data) => axiosInstance.post("/services", data),
  deleteService: (id) => axiosInstance.delete(`/services/${id}`),

  // Products
  getProducts: () => axiosInstance.get("/products"),
  createProduct: (data) => axiosInstance.post("/products", data),
  deleteProduct: (id) => axiosInstance.delete(`/products/${id}`),

  // Sales
  getSales: () => axiosInstance.get("/sales"),
  createSale: (data) => axiosInstance.post("/sales", data),

  // Costs
  getCosts: () => axiosInstance.get("/costs"),
  createCost: (data) => axiosInstance.post("/costs", data),
  deleteCost: (id) => axiosInstance.delete(`/costs/${id}`),

  // Service Costs
  getServiceCosts: (serviceId) => axiosInstance.get(`/service-costs/${serviceId}`),
  createServiceCost: (data) => axiosInstance.post("/service-costs", data),

  // Config
  getConfig: () => axiosInstance.get("/config"),
  updateConfig: (data) => axiosInstance.put("/config", data),

  // Calculations
  calculatePayroll: (empId) => axiosInstance.get(`/calculate/payroll/${empId}`),

  // PDFs
  downloadHolerite: (empId) =>
    axiosInstance.get(`/pdf/holerite/${empId}`, { responseType: "blob" }),
  downloadDRE: () => axiosInstance.get("/pdf/dre", { responseType: "blob" }),

  // DRE
  getDRE: () => axiosInstance.get("/dre"),

  // Indicators
  getIndicators: () => axiosInstance.get("/indicators"),
};

// ======================
// HELPERS
// ======================

// ✅ Garante formatação segura mesmo para valores nulos, string, etc.
export const formatMoney = (value) => {
  const num = Number(value);
  if (isNaN(num)) return "R$ 0,00";
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
};

// ✅ Tratamento mais robusto para datas
export const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return isNaN(date.getTime())
    ? dateString
    : date.toLocaleDateString("pt-BR", { timeZone: "UTC" });
};
