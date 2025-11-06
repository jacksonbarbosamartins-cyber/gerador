import React, { useState } from 'react';

const LaborRights = () => {
  const [expandedSection, setExpandedSection] = useState(null);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">⚖️ Direitos Trabalhistas e Previdenciários</h1>
        <p className="text-gray-600">Guia completo sobre direitos trabalhistas, previdenciários e tributários</p>
      </div>

      <div className="alert-info mb-8">
        <p className="font-semibold">📘 Este é um guia educacional completo. Para decisões específicas, consulte sempre um contador ou advogado trabalhista, bem como as normas oficiais atualizadas.</p>
      </div>

      {/* Cards principais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="text-4xl mb-4">💼</div>
          <h2 className="text-xl font-bold mb-4">Trabalhista (CLT)</h2>
          <ul className="space-y-2 text-sm">
            <li>• <strong>13º salário:</strong> Pago em 2 parcelas (até nov/dez)</li>
            <li>• <strong>Férias:</strong> 30 dias + adicional 1/3</li>
            <li>• <strong>FGTS:</strong> 8% sobre remuneração mensal</li>
            <li>• <strong>Horas extras:</strong> Mínimo +50%</li>
            <li>• <strong>Aviso prévio:</strong> Mínimo 30 dias</li>
            <li>• <strong>Adicional noturno:</strong> Mínimo +20%</li>
            <li>• <strong>Descanso semanal:</strong> 24h consecutivas</li>
            <li>• <strong>Licença maternidade:</strong> 120 dias</li>
            <li>• <strong>Licença paternidade:</strong> 5 dias</li>
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <div className="text-4xl mb-4">🛡️</div>
          <h2 className="text-xl font-bold mb-4">Previdenciário (INSS)</h2>
          <ul className="space-y-2 text-sm">
            <li>• <strong>Contribuição:</strong> 7,5% a 14% (progressivo)</li>
            <li>• <strong>Aposentadoria:</strong> Por idade ou tempo</li>
            <li>• <strong>Auxílio-doença:</strong> Após 15 dias afastado</li>
            <li>• <strong>Salário-maternidade:</strong> 120 dias</li>
            <li>• <strong>Pensão por morte:</strong> Para dependentes</li>
            <li>• <strong>Auxílio-acidente:</strong> Sequelas permanentes</li>
            <li>• <strong>Auxílio-reclusão:</strong> Para dependentes</li>
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="text-4xl mb-4">🏛️</div>
          <h2 className="text-xl font-bold mb-4">Tributário</h2>
          <ul className="space-y-2 text-sm">
            <li>• <strong>IRPJ:</strong> 15% + adicional 10%</li>
            <li>• <strong>CSLL:</strong> 9% sobre lucro</li>
            <li>• <strong>PIS/COFINS:</strong> Sobre faturamento</li>
            <li>• <strong>IRRF:</strong> Descontado na fonte</li>
            <li>• <strong>eSocial:</strong> Obrigação digital</li>
            <li>• <strong>SPED:</strong> Sistema público digital</li>
            <li>• <strong>DCTF:</strong> Declaração de débitos</li>
          </ul>
        </div>
      </div>
      <div className="card mb-8"><h2 className="text-2xl font-bold mb-4">Rescisao e Estabilidade</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div><h3 className="font-bold mb-3">Rescisao sem Justa Causa</h3><ul className="space-y-2 text-sm"><li>• Saldo de salario</li><li>• 13º proporcional</li><li>• Ferias + 1/3</li><li>• Aviso previo</li><li>• Multa 40% FGTS</li><li>• Seguro-desemprego</li></ul></div><div><h3 className="font-bold mb-3">Pedido de Demissao</h3><ul className="space-y-2 text-sm"><li>• Saldo de salario</li><li>• 13º proporcional</li><li>• Ferias vencidas + 1/3</li><li>• Nao recebe: multa FGTS</li><li>• Nao recebe: seguro-desemprego</li></ul></div></div></div>
      <div className="card bg-blue-50"><h2 className="text-2xl font-bold mb-4">Links Uteis</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm"><div><p className="font-semibold mb-2">Governo</p><ul className="space-y-1 text-blue-600"><li><a href="https://www.gov.br/trabalho-e-emprego/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">Portal Gov.br - Trabalho</a></li><li><a href="https://www.gov.br/inss/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">INSS</a></li><li><a href="https://www.gov.br/receitafederal/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">Receita Federal</a></li></ul></div><div><p className="font-semibold mb-2">Obrigacoes</p><ul className="space-y-1 text-blue-600"><li><a href="https://www.gov.br/esocial/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">eSocial</a></li><li><a href="https://www.tst.jus.br" target="_blank" rel="noopener noreferrer" className="hover:underline">TST</a></li></ul></div></div></div>
    </div>
  );
};

export default LaborRights;