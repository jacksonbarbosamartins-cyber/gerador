import React from 'react';

const LaborRights = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          ⚖️ Direitos Trabalhistas
        </h1>
        <p className="text-gray-600">
          Guia prático sobre direitos trabalhistas, previdenciários e tributários
        </p>
      </div>

      <div className="alert-info mb-8">
        <p className="font-semibold">
          📝 Resumo prático. Consulte sempre as normas oficiais e a legislação atualizada para decisões finais.
        </p>
      </div>

      {/* Principais direitos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="text-4xl mb-4">💼</div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Trabalhista (CLT)
          </h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• <strong>13º salário:</strong> Pago em até duas parcelas, proporcional aos meses trabalhados.</li>
            <li>• <strong>Férias:</strong> 30 dias após 12 meses de trabalho, com adicional de 1/3.</li>
            <li>• <strong>FGTS:</strong> Depósito mensal de 8% sobre a remuneração.</li>
            <li>• <strong>Horas extras:</strong> Remuneração mínima de 50% a mais.</li>
            <li>• <strong>Aviso prévio:</strong> Mínimo 30 dias (proporcional por tempo de serviço).</li>
            <li>• <strong>Adicional noturno:</strong> Adicional mínimo de 20%.</li>
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <div className="text-4xl mb-4">🛡️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Previdenciário (INSS)
          </h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• <strong>Contribuição:</strong> Desconto do empregado conforme faixas progressivas (7,5% a 14%).</li>
            <li>• <strong>Benefícios:</strong> Aposentadoria, auxílio-doença, salário-maternidade, pensão por morte.</li>
            <li>• <strong>Carência:</strong> Varia por benefício; verifique o site do INSS para requisitos.</li>
            <li>• <strong>Recolhimento:</strong> Empresa deve recolher as contribuições e gerar guia (GFIP/FGTS/eSocial).</li>
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="text-4xl mb-4">🏛️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Tributário / Obrigações
          </h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• <strong>IRPJ / CSLL:</strong> Tributos sobre o lucro (IRPJ 15% + adicional; CSLL ~9%).</li>
            <li>• <strong>IVA / PIS/COFINS:</strong> Tributos sobre faturamento/consumo.</li>
            <li>• <strong>Obrigações acessórias:</strong> eSocial, SPED, DCTF, EFD-Reinf, Escrituração Contábil.</li>
            <li>• <strong>Planejamento fiscal:</strong> Escolha de regime (Lucro Real, Presumido, Simples) impacta impostos.</li>
          </ul>
        </div>
      </div>

      {/* Rescisão e estabilidade */}
      <div className="card mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          🔎 Rescisão, Estabilidade e Direitos Especiais
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-bold text-gray-800 mb-3">
              Rescisão sem Justa Causa
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Saldo de salário</li>
              <li>• 13º salário proporcional</li>
              <li>• Férias + 1/3 (vencidas e proporcionais)</li>
              <li>• Aviso prévio (trabalhado ou indenizado)</li>
              <li>• Multa de 40% do FGTS</li>
              <li>• Liberação do FGTS</li>
              <li>• Seguro-desemprego (se elegivel)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-gray-800 mb-3">
              Pedido de Demissão
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Saldo de salário</li>
              <li>• 13º salário proporcional</li>
              <li>• Férias vencidas + 1/3</li>
              <li>• Férias proporcionais + 1/3</li>
              <li>• <strong>Não recebe:</strong> Multa do FGTS, saque do FGTS, seguro-desemprego</li>
              <li>• Deve cumprir aviso prévio (ou indenizar empresa)</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <h3 className="font-bold text-gray-800 mb-2">
            🔒 Estabilidades
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• <strong>Gestante:</strong> Desde a confirmação da gravidez até 5 meses após o parto.</li>
            <li>• <strong>Acidentado:</strong> 12 meses após a alta do auxílio-doença acidentário.</li>
            <li>• <strong>Cipeiro:</strong> Desde a candidatura até 1 ano após o mandato na CIPA.</li>
            <li>• <strong>Dirigente sindical:</strong> Durante o mandato e até 1 ano após.</li>
          </ul>
        </div>
      </div>

      {/* Links úteis */}
      <div className="card bg-blue-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          📚 Links Úteis
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-semibold text-gray-800 mb-2">Governo Federal</p>
            <ul className="space-y-1 text-blue-600">
              <li>
                <a
                  href="https://www.gov.br/trabalho-e-emprego/pt-br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  → Portal Gov.br - Trabalho
                </a>
              </li>
              <li>
                <a
                  href="https://www.gov.br/inss/pt-br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  → INSS
                </a>
              </li>
              <li>
                <a
                  href="https://www.gov.br/receitafederal/pt-br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  → Receita Federal
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-gray-800 mb-2">Obrigações</p>
            <ul className="space-y-1 text-blue-600">
              <li>
                <a
                  href="https://www.gov.br/esocial/pt-br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  → eSocial
                </a>
              </li>
              <li>
                <a
                  href="https://www.tst.jus.br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  → TST (Tribunal Superior do Trabalho)
                </a>
              </li>
              <li>
                <a
                  href="https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  → Lei 8.213/91 (Benefícios INSS)
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaborRights;
