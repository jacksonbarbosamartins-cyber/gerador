import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Payroll from './pages/Payroll';
import Services from './pages/Services';
import Products from './pages/Products';
import Costs from './pages/Costs';
import ServiceCosts from './pages/ServiceCosts';
import Accounting from './pages/Accounting';
import DRE from './pages/DRE';
import Indicators from './pages/Indicators';
import LaborRights from './pages/LaborRights';
import Investments from './pages/Investments';
import JurosCompostos from './pages/JurosCompostos';
import NotasFiscais from './pages/NotasFiscais';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/payroll" element={<Payroll />} />
          <Route path="/services" element={<Services />} />
          <Route path="/products" element={<Products />} />
          <Route path="/costs" element={<Costs />} />
          <Route path="/service-costs" element={<ServiceCosts />} />
          <Route path="/accounting" element={<Accounting />} />
          <Route path="/dre" element={<DRE />} />
          <Route path="/indicators" element={<Indicators />} />
          <Route path="/labor-rights" element={<LaborRights />} />
          <Route path="/investments" element={<Investments />} />
          <Route path="/juros-compostos" element={<JurosCompostos />} />
          <Route path="/notas-fiscais" element={<NotasFiscais />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
