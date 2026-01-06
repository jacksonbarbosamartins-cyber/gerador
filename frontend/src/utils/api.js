import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Configurar axios sem timeout (não podemos setar Connection via axios)
const axiosInstance = axios.create({
  timeout: 0, // Sem timeout
  headers: {
    'Content-Type': 'application/json'
  }
});

export const api = {
  // Employees
  getEmployees: () => axiosInstance.get(`${API}/employees`),
  createEmployee: (data) => axiosInstance.post(`${API}/employees`, data),
  updateEmployee: (id, data) => axiosInstance.put(`${API}/employees/${id}`, data),
  deleteEmployee: (id) => axiosInstance.delete(`${API}/employees/${id}`),
  getEmployee: (id) => axiosInstance.get(`${API}/employees/${id}`),

  // Services
  getServices: () => axiosInstance.get(`${API}/services`),
  createService: (data) => axiosInstance.post(`${API}/services`, data),
  deleteService: (id) => axiosInstance.delete(`${API}/services/${id}`),

  // Products
  getProducts: () => axiosInstance.get(`${API}/products`),
  createProduct: (data) => axiosInstance.post(`${API}/products`, data),
  deleteProduct: (id) => axiosInstance.delete(`${API}/products/${id}`),

  // Sales
  getSales: () => axiosInstance.get(`${API}/sales`),
  createSale: (data) => axiosInstance.post(`${API}/sales`, data),
  deleteSale: (id) => axiosInstance.delete(`${API}/sales/${id}`),

  // Costs
  getCosts: () => axiosInstance.get(`${API}/costs`),
  createCost: (data) => axiosInstance.post(`${API}/costs`, data),
  deleteCost: (id) => axiosInstance.delete(`${API}/costs/${id}`),

  // Service Costs
  getServiceCosts: (serviceId) => axiosInstance.get(`${API}/service-costs/${serviceId}`),
  createServiceCost: (data) => axiosInstance.post(`${API}/service-costs`, data),

  // Config
  getConfig: () => axiosInstance.get(`${API}/config`),
  updateConfig: (data) => axiosInstance.put(`${API}/config`, data),

  // Calculations
  calculatePayroll: (empId) => axiosInstance.get(`${API}/calculate/payroll/${empId}`),

  // PDFs
  downloadHolerite: (empId) => axiosInstance.get(`${API}/pdf/holerite/${empId}`, { responseType: 'blob' }),
  downloadDRE: () => axiosInstance.get(`${API}/pdf/dre`, { responseType: 'blob' }),

  // DRE
  getDRE: () => axiosInstance.get(`${API}/dre`),

  // Indicators
  getIndicators: () => axiosInstance.get(`${API}/indicators`),

  // Accounting (Livro Razão)
  getAccounts: () => axiosInstance.get(`${API}/accounts`),
  createAccount: (data) => axiosInstance.post(`${API}/accounts`, data),
  deleteAccount: (id) => axiosInstance.delete(`${API}/accounts/${id}`),
  
  getEntries: () => axiosInstance.get(`${API}/entries`),
  createEntry: (data) => axiosInstance.post(`${API}/entries`, data),
  deleteEntry: (id) => axiosInstance.delete(`${API}/entries/${id}`),
  
  getLedger: (accountId) => axiosInstance.get(`${API}/ledger/${accountId}`),
  getTrialBalance: () => axiosInstance.get(`${API}/trial-balance`),
  getBalanceSheet: () => axiosInstance.get(`${API}/balance-sheet`),
  
  // Investments
  getInvestments: () => axiosInstance.get(`${API}/investments`),
  createInvestment: (data) => axiosInstance.post(`${API}/investments`, data),
  getInvestmentAnalysis: (id) => axiosInstance.get(`${API}/investments/${id}`),
  deleteInvestment: (id) => axiosInstance.delete(`${API}/investments/${id}`),
  
  // Notas Fiscais
  getNotasFiscais: () => axiosInstance.get(`${API}/notas-fiscais`),
  createNotaFiscal: (data) => axiosInstance.post(`${API}/notas-fiscais`, data),
  getNotaFiscal: (id) => axiosInstance.get(`${API}/notas-fiscais/${id}`),
  deleteNotaFiscal: (id) => axiosInstance.delete(`${API}/notas-fiscais/${id}`),
};

export const formatMoney = (value) => {
  try {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  } catch {
    return 'R$ 0,00';
  }
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  } catch {
    return dateString;
  }
};
