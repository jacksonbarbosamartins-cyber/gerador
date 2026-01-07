import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/employees', label: 'Funcionários', icon: '👥' },
    { path: '/payroll', label: 'Folha de Pagamento', icon: '💰' },
    { path: '/services', label: 'Serviços', icon: '🛠️' },
    { path: '/products', label: 'Produtos/Vendas', icon: '🛒' },
    { path: '/costs', label: 'Custos', icon: '💸' },
    { path: '/service-costs', label: 'Custos por Serviços', icon: '🔗' },
    { path: '/accounting', label: 'Lançamentos Contábeis', icon: '📒' },
    { path: '/notas-fiscais', label: 'Notas Fiscais', icon: '📄' },
    { path: '/investments', label: 'Análise de Investimentos', icon: '💎' },
    { path: '/juros-compostos', label: 'Juros Compostos', icon: '💹' },
    { path: '/dre', label: 'DRE', icon: '📈' },
    { path: '/indicators', label: 'Indicadores', icon: '📉' },
    { path: '/labor-rights', label: 'Direitos Trabalhistas', icon: '⚖️' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-gradient-to-b from-blue-600 to-blue-800 text-white transition-all duration-300 ease-in-out flex flex-col`}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarOpen && (
            <h1 className="text-xl font-bold">Sistema Financeiro</h1>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-white hover:bg-blue-700 p-2 rounded"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className="flex-1 px-4">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all ${
                location.pathname === item.path
                  ? 'bg-blue-500 shadow-lg'
                  : 'hover:bg-blue-700'
              }`}
            >
              <span className="text-2xl">{item.icon}</span>
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-blue-500">
          {sidebarOpen && (
            <div className="text-sm text-blue-200">
              <p>© 2025 Sistema Contábil</p>
              <p className="mt-1">v1.0.0</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
