import React from 'react';

const LaborRights = () => {
  return (
    <div>
      <div className="mb-8"><h1 className="text-4xl font-bold text-gray-800 mb-2">Direitos Trabalhistas</h1><p className="text-gray-600">Guia pratico sobre direitos trabalhistas</p></div>
      <div className="alert-info mb-8"><p className="font-semibold">Resumo pratico. Consulte sempre as normas oficiais.</p></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100"><div className="text-4xl mb-4">💼</div><h2 className="text-xl font-bold mb-4">Trabalhista (CLT)</h2><ul className="space-y-2 text-sm"><li>• 13º salario: 2 parcelas</li><li>• Ferias: 30 dias + 1/3</li><li>• FGTS: 8% mensal</li><li>• Horas extras: +50%</li><li>• Aviso previo: min 30 dias</li><li>• Adicional noturno: +20%</li></ul></div>
        <div className="card bg-gradient-to-br from-green-50 to-green-100"><div className="text-4xl mb-4">🛡️</div><h2 className="text-xl font-bold mb-4">Previdenciario (INSS)</h2><ul className="space-y-2 text-sm"><li>• Contribuicao: 7.5% a 14%</li><li>• Aposentadoria</li><li>• Auxilio-doenca</li><li>• Salario-maternidade</li><li>• Pensao por morte</li></ul></div>
        <div className="card bg-gradient-to-br from-purple-50 to-purple-100"><div className="text-4xl mb-4">🏛️</div><h2 className="text-xl font-bold mb-4">Tributario</h2><ul className="space-y-2 text-sm"><li>• IRPJ: 15% + adicional</li><li>• CSLL: 9%</li><li>• IVA/PIS/COFINS</li><li>• eSocial, SPED, DCTF</li></ul></div>
      </div>
      <div className="card mb-8"><h2 className="text-2xl font-bold mb-4">Rescisao e Estabilidade</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div><h3 className="font-bold mb-3">Rescisao sem Justa Causa</h3><ul className="space-y-2 text-sm"><li>• Saldo de salario</li><li>• 13º proporcional</li><li>• Ferias + 1/3</li><li>• Aviso previo</li><li>• Multa 40% FGTS</li><li>• Seguro-desemprego</li></ul></div><div><h3 className="font-bold mb-3">Pedido de Demissao</h3><ul className="space-y-2 text-sm"><li>• Saldo de salario</li><li>• 13º proporcional</li><li>• Ferias vencidas + 1/3</li><li>• Nao recebe: multa FGTS</li><li>• Nao recebe: seguro-desemprego</li></ul></div></div></div>
      <div className="card bg-blue-50"><h2 className="text-2xl font-bold mb-4">Links Uteis</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm"><div><p className="font-semibold mb-2">Governo</p><ul className="space-y-1 text-blue-600"><li><a href="https://www.gov.br/trabalho-e-emprego/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">Portal Gov.br - Trabalho</a></li><li><a href="https://www.gov.br/inss/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">INSS</a></li><li><a href="https://www.gov.br/receitafederal/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">Receita Federal</a></li></ul></div><div><p className="font-semibold mb-2">Obrigacoes</p><ul className="space-y-1 text-blue-600"><li><a href="https://www.gov.br/esocial/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">eSocial</a></li><li><a href="https://www.tst.jus.br" target="_blank" rel="noopener noreferrer" className="hover:underline">TST</a></li></ul></div></div></div>
    </div>
  );
};

export default LaborRights;