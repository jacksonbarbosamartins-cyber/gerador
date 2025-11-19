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
  getEmployees: () => axios.get(`${API}/employees`),
  createEmployee: (data) => axios.post(`${API}/employees`, data),
  updateEmployee: (id, data) => axios.put(`${API}/employees/${id}`, data),
  deleteEmployee: (id) => axios.delete(`${API}/employees/${id}`),
  getEmployee: (id) => axios.get(`${API}/employees/${id}`),

  // Services
  getServices: () => axios.get(`${API}/services`),
  createService: (data) => axios.post(`${API}/services`, data),
  deleteService: (id) => axios.delete(`${API}/services/${id}`),

  // Products
  getProducts: () => axios.get(`${API}/products`),
  createProduct: (data) => axios.post(`${API}/products`, data),
  deleteProduct: (id) => axios.delete(`${API}/products/${id}`),

  // Sales
  getSales: () => axios.get(`${API}/sales`),
  createSale: (data) => axios.post(`${API}/sales`, data),

  // Costs
  getCosts: () => axios.get(`${API}/costs`),
  createCost: (data) => axios.post(`${API}/costs`, data),
  deleteCost: (id) => axios.delete(`${API}/costs/${id}`),

  // Service Costs
  getServiceCosts: (serviceId) => axios.get(`${API}/service-costs/${serviceId}`),
  createServiceCost: (data) => axios.post(`${API}/service-costs`, data),

  // Config
  getConfig: () => axios.get(`${API}/config`),
  updateConfig: (data) => axios.put(`${API}/config`, data),

  // Calculations
  calculatePayroll: (empId) => axios.get(`${API}/calculate/payroll/${empId}`),

  // PDFs
  downloadHolerite: (empId) => axios.get(`${API}/pdf/holerite/${empId}`, { responseType: 'blob' }),
  downloadDRE: () => axios.get(`${API}/pdf/dre`, { responseType: 'blob' }),

  // DRE
  getDRE: () => axios.get(`${API}/dre`),

  // Indicators
  getIndicators: () => axios.get(`${API}/indicators`),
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
