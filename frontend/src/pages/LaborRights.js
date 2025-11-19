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
        <p className="text-gray-600">Guia completo sobre direitos trabalhistas, previdenciários e tributários no Brasil</p>
      </div>

      <div className="alert-info mb-8">
        <p className="font-semibold">📘 Este é um guia educacional completo. Para decisões específicas, consulte sempre um contador, advogado trabalhista ou as normas oficiais atualizadas.</p>
      </div>

      {/* Cards principais resumidos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="text-4xl mb-4">💼</div>
          <h2 className="text-xl font-bold mb-4">Trabalhista (CLT)</h2>
          <ul className="space-y-2 text-sm">
            <li>• <strong>13º salário:</strong> 2 parcelas</li>
            <li>• <strong>Férias:</strong> 30 dias + 1/3</li>
            <li>• <strong>FGTS:</strong> 8% mensal</li>
            <li>• <strong>Horas extras:</strong> Mín +50%</li>
            <li>• <strong>Aviso prévio:</strong> Mín 30 dias</li>
            <li>• <strong>Adicional noturno:</strong> +20%</li>
            <li>• <strong>Licença maternidade:</strong> 120 dias</li>
            <li>• <strong>Licença paternidade:</strong> 5 dias</li>
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <div className="text-4xl mb-4">🛡️</div>
          <h2 className="text-xl font-bold mb-4">Previdenciário (INSS)</h2>
          <ul className="space-y-2 text-sm">
            <li>• <strong>Contribuição:</strong> 7,5% a 14%</li>
            <li>• <strong>Aposentadoria:</strong> Idade/tempo</li>
            <li>• <strong>Auxílio-doença:</strong> Após 15 dias</li>
            <li>• <strong>Salário-maternidade:</strong> 120 dias</li>
            <li>• <strong>Pensão por morte:</strong> Dependentes</li>
            <li>• <strong>Auxílio-acidente:</strong> Sequelas</li>
            <li>• <strong>Auxílio-reclusão:</strong> Dependentes</li>
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="text-4xl mb-4">🏛️</div>
          <h2 className="text-xl font-bold mb-4">Tributário</h2>
          <ul className="space-y-2 text-sm">
            <li>• <strong>IRPJ:</strong> 15% + adicional 10%</li>
            <li>• <strong>CSLL:</strong> 9% sobre lucro</li>
            <li>• <strong>PIS/COFINS:</strong> Faturamento</li>
            <li>• <strong>IRRF:</strong> Na fonte</li>
            <li>• <strong>eSocial:</strong> Obrigação digital</li>
            <li>• <strong>SPED:</strong> Sistema público</li>
            <li>• <strong>DCTF:</strong> Declaração débitos</li>
          </ul>
        </div>
      </div>

      {/* SEÇÃO EXPANDIDA: INSS E PREVIDÊNCIA */}
      <div className="card mb-8 bg-gradient-to-br from-green-50 to-emerald-50">
        <div 
          className="flex justify-between items-center cursor-pointer"
          onClick={() => toggleSection('inss')}
        >
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            🛡️ Sistema Previdenciário Brasileiro (INSS) - História e Funcionamento
          </h2>
          <span className="text-2xl">{expandedSection === 'inss' ? '▼' : '▶'}</span>
        </div>

        {expandedSection === 'inss' && (
          <div className="mt-6 space-y-6">
            {/* Origem e História */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-2xl font-bold text-green-700 mb-4 flex items-center gap-2">
                📜 Origem e História do INSS
              </h3>
              <div className="space-y-4 text-gray-700">
                <p className="leading-relaxed">
                  O <strong>Instituto Nacional do Seguro Social (INSS)</strong> é uma autarquia federal brasileira vinculada ao Ministério da Previdência Social, responsável por operacionalizar o reconhecimento de direitos e o pagamento de benefícios previdenciários no Brasil.
                </p>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-bold text-lg mb-3">📅 Linha do Tempo:</h4>
                  <ul className="space-y-3">
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[80px]">1923:</span>
                      <span>Criação das Caixas de Aposentadoria e Pensões (CAPs) através da <strong>Lei Eloy Chaves</strong> - considerada o marco inicial da Previdência Social no Brasil. Primeira CAP foi dos ferroviários.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[80px]">1930-1945:</span>
                      <span>Criação dos Institutos de Aposentadoria e Pensões (IAPs) por categoria profissional: marítimos (1933), comerciários (1934), bancários (1934), industriários (1936).</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[80px]">1960:</span>
                      <span>Criação da Lei Orgânica da Previdência Social (LOPS) - primeira tentativa de uniformização das regras previdenciárias.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[80px]">1966:</span>
                      <span>Unificação dos IAPs no <strong>Instituto Nacional de Previdência Social (INPS)</strong>.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[80px]">1977:</span>
                      <span>Criação do Sistema Nacional de Previdência e Assistência Social (SINPAS), separando previdência (INPS), assistência médica (INAMPS) e assistência social (LBA).</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[80px]">1988:</span>
                      <span><strong>Constituição Federal</strong> estabelece a Seguridade Social (Previdência + Saúde + Assistência Social) como direito fundamental.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[80px]">1990:</span>
                      <span>Fusão do INPS com IAPAS, criando o <strong>Instituto Nacional do Seguro Social (INSS)</strong> através da Lei nº 8.029/90.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-green-600 min-w-[80px]">2019:</span>
                      <span><strong>Reforma da Previdência</strong> (EC 103/2019) - principais mudanças: idade mínima, regras de transição, fim da aposentadoria por tempo de contribuição.</span>
                    </li>
                  </ul>
                </div>

                <p className="leading-relaxed mt-4">
                  <strong>Objetivo original:</strong> Proteger os trabalhadores e suas famílias contra riscos sociais como velhice, invalidez, doença, maternidade, desemprego e morte. O sistema brasileiro adota o modelo de <strong>repartição simples</strong>, onde os trabalhadores ativos financiam os aposentados atuais.
                </p>
              </div>
            </div>

            {/* Como funciona */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-2xl font-bold text-green-700 mb-4">⚙️ Como Funciona o INSS</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-bold text-lg mb-3">💰 Contribuições (Desconto na Folha)</h4>
                    <table className="w-full text-sm">
                      <thead className="bg-green-600 text-white">
                        <tr>
                          <th className="p-2 text-left">Salário (R$)</th>
                          <th className="p-2 text-right">Alíquota</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="p-2">Até 1.518,00</td>
                          <td className="p-2 text-right font-bold">7,5%</td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">1.518,01 a 2.793,88</td>
                          <td className="p-2 text-right font-bold">9%</td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">2.793,89 a 4.190,83</td>
                          <td className="p-2 text-right font-bold">12%</td>
                        </tr>
                        <tr>
                          <td className="p-2">4.190,84 a 8.157,41</td>
                          <td className="p-2 text-right font-bold">14%</td>
                        </tr>
                      </tbody>
                    </table>
                    <p className="text-xs mt-3 text-gray-600">
                      * O cálculo é progressivo por faixa (cada faixa com sua alíquota)
                    </p>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-bold text-lg mb-3">👔 Contribuição do Empregador</h4>
                    <ul className="space-y-2 text-sm">
                      <li>• <strong>20%</strong> sobre a folha de pagamento (cota patronal)</li>
                      <li>• <strong>RAT</strong> (Risco Ambiental do Trabalho): 1% a 3%</li>
                      <li>• <strong>Terceiros:</strong> 5,8% (Sistema S, Incra, Salário-Educação)</li>
                      <li>• <strong>Total aproximado:</strong> 26,8% a 28,8%</li>
                    </ul>
                    <div className="mt-4 p-3 bg-white rounded border-l-4 border-blue-500">
                      <p className="text-sm">
                        💡 <strong>Importante:</strong> A empresa paga aproximadamente 2,5x mais do que o desconto do funcionário!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Benefícios Detalhados */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-2xl font-bold text-green-700 mb-4">🎁 Benefícios do INSS</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded">
                  <h4 className="font-bold text-lg mb-2">👴 Aposentadoria por Idade</h4>
                  <ul className="text-sm space-y-1">
                    <li>• <strong>Homens:</strong> 65 anos + 20 anos contribuição</li>
                    <li>• <strong>Mulheres:</strong> 62 anos + 15 anos contribuição</li>
                    <li>• <strong>Carência:</strong> 180 meses (15 anos)</li>
                  </ul>
                </div>

                <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded">
                  <h4 className="font-bold text-lg mb-2">⏰ Aposentadoria por Tempo de Contribuição</h4>
                  <ul className="text-sm space-y-1">
                    <li>• <strong>Extinta em 2019</strong> (mantida em regras de transição)</li>
                    <li>• <strong>Antes:</strong> 35 anos (H) / 30 anos (M)</li>
                    <li>• <strong>Hoje:</strong> Soma de idade + tempo (pedágio)</li>
                  </ul>
                </div>

                <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded">
                  <h4 className="font-bold text-lg mb-2">🏥 Auxílio-Doença</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Incapacidade temporária para trabalho</li>
                    <li>• Carência: 12 meses (exceto acidente)</li>
                    <li>• Empresa paga 15 primeiros dias</li>
                    <li>• INSS paga a partir do 16º dia</li>
                    <li>• Valor: 91% do salário de benefício</li>
                  </ul>
                </div>

                <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded">
                  <h4 className="font-bold text-lg mb-2">♿ Aposentadoria por Invalidez</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Incapacidade permanente</li>
                    <li>• Carência: 12 meses</li>
                    <li>• Valor: 60% + 2% por ano acima de 20 anos</li>
                    <li>• Adicional 25% se necessitar acompanhante</li>
                  </ul>
                </div>

                <div className="border-l-4 border-pink-500 bg-pink-50 p-4 rounded">
                  <h4 className="font-bold text-lg mb-2">🤰 Salário-Maternidade</h4>
                  <ul className="text-sm space-y-1">
                    <li>• 120 dias (4 meses)</li>
                    <li>• Pode iniciar até 28 dias antes do parto</li>
                    <li>• Sem carência para CLT</li>
                    <li>• Valor: salário integral (CLT)</li>
                    <li>• Estabilidade até 5 meses após parto</li>
                  </ul>
                </div>

                <div className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded">
                  <h4 className="font-bold text-lg mb-2">💀 Pensão por Morte</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Para dependentes do segurado falecido</li>
                    <li>• Sem carência</li>
                    <li>• Valor: 50% + 10% por dependente</li>
                    <li>• Máximo: 100% do benefício</li>
                    <li>• Duração varia conforme idade do cônjuge</li>
                  </ul>
                </div>

                <div className="border-l-4 border-orange-500 bg-orange-50 p-4 rounded">
                  <h4 className="font-bold text-lg mb-2">🦽 Auxílio-Acidente</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Após consolidação de lesão/sequela</li>
                    <li>• Redução permanente da capacidade</li>
                    <li>• Valor: 50% do salário de benefício</li>
                    <li>• Cumulativo com salário (indenização)</li>
                  </ul>
                </div>

                <div className="border-l-4 border-gray-500 bg-gray-50 p-4 rounded">
                  <h4 className="font-bold text-lg mb-2">🔒 Auxílio-Reclusão</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Para dependentes de segurado preso</li>
                    <li>• Limite de renda: último salário ≤ R$ 1.754,18</li>
                    <li>• Duração: enquanto durar reclusão</li>
                    <li>• Valor: mesmo da pensão por morte</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Cálculo do Benefício */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-2xl font-bold text-green-700 mb-4">🧮 Como é Calculado o Valor do Benefício</h3>
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-bold mb-3">📊 Regra Atual (após Reforma de 2019):</h4>
                  <ol className="space-y-3 text-sm">
                    <li className="flex gap-3">
                      <span className="font-bold text-blue-600 min-w-[30px]">1.</span>
                      <span><strong>Média de TODOS os salários:</strong> Considera 100% dos salários desde julho/1994 (corrigidos monetariamente)</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-blue-600 min-w-[30px]">2.</span>
                      <span><strong>Coeficiente:</strong> 60% da média + 2% por ano acima de 20 anos (H) ou 15 anos (M)</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-bold text-blue-600 min-w-[30px]">3.</span>
                      <span><strong>Exemplo:</strong> Homem com 30 anos de contribuição = 60% + 20% (10 anos × 2%) = 80% da média</span>
                    </li>
                  </ol>
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500">
                  <h4 className="font-bold mb-2">⚠️ Importante:</h4>
                  <p className="text-sm">Para receber 100% da média dos salários, é necessário:</p>
                  <ul className="text-sm mt-2 space-y-1">
                    <li>• <strong>Homens:</strong> 40 anos de contribuição (60% + 40% = 100%)</li>
                    <li>• <strong>Mulheres:</strong> 35 anos de contribuição (60% + 40% = 100%)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rescisão */}
      <div className="card mb-8">
        <div 
          className="flex justify-between items-center cursor-pointer"
          onClick={() => toggleSection('rescisao')}
        >
          <h2 className="text-2xl font-bold text-gray-800">📋 Rescisão e Estabilidade</h2>
          <span className="text-2xl">{expandedSection === 'rescisao' ? '▼' : '▶'}</span>
        </div>

        {expandedSection === 'rescisao' && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
              <h3 className="font-bold text-lg mb-3">🚫 Demissão sem Justa Causa</h3>
              <ul className="space-y-2 text-sm">
                <li>✓ Saldo de salário</li>
                <li>✓ 13º salário proporcional</li>
                <li>✓ Férias vencidas + 1/3</li>
                <li>✓ Férias proporcionais + 1/3</li>
                <li>✓ Aviso prévio (trabalhado ou indenizado)</li>
                <li>✓ Multa de 40% do FGTS</li>
                <li>✓ Liberação do saldo do FGTS</li>
                <li>✓ Seguro-desemprego (se elegível)</li>
                <li>✓ Código 01 para saque FGTS</li>
              </ul>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
              <h3 className="font-bold text-lg mb-3">📝 Pedido de Demissão</h3>
              <ul className="space-y-2 text-sm">
                <li>✓ Saldo de salário</li>
                <li>✓ 13º salário proporcional</li>
                <li>✓ Férias vencidas + 1/3</li>
                <li>✓ Férias proporcionais + 1/3</li>
                <li>✗ NÃO recebe multa do FGTS</li>
                <li>✗ NÃO saca FGTS</li>
                <li>✗ NÃO tem direito a seguro-desemprego</li>
                <li>✗ Deve cumprir aviso (ou indenizar empresa)</li>
              </ul>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500">
              <h3 className="font-bold text-lg mb-3">⚡ Justa Causa (demissão pelo empregador)</h3>
              <ul className="space-y-2 text-sm">
                <li>✓ Apenas saldo de salário</li>
                <li>✓ Férias vencidas + 1/3</li>
                <li>✗ Perde tudo: 13º, FGTS, multa, seguro</li>
                <li className="font-bold text-red-600">Motivos: desonestidade, indisciplina, embriaguez, abandono (30+ dias)</li>
              </ul>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
              <h3 className="font-bold text-lg mb-3">🛡️ Estabilidades</h3>
              <ul className="space-y-2 text-sm">
                <li>👶 <strong>Gestante:</strong> Da confirmação até 5 meses após parto</li>
                <li>🏥 <strong>Acidentado:</strong> 12 meses após alta do auxílio-acidente</li>
                <li>🪧 <strong>Cipeiro:</strong> Da candidatura até 1 ano após mandato</li>
                <li>🏛️ <strong>Sindicalista:</strong> Durante e até 1 ano após mandato</li>
                <li>⚖️ <strong>Pré-aposentadoria:</strong> 24 meses antes da aposentadoria (convenção)</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Links úteis */}
      <div className="card bg-blue-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">🔗 Links Úteis</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="font-semibold text-gray-800 mb-2">🏛️ Governo Federal</p>
            <ul className="space-y-1 text-blue-600">
              <li><a href="https://www.gov.br/trabalho-e-emprego/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">→ Ministério do Trabalho</a></li>
              <li><a href="https://www.gov.br/inss/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">→ INSS - Meu INSS</a></li>
              <li><a href="https://www.gov.br/receitafederal/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">→ Receita Federal</a></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-gray-800 mb-2">📋 Obrigações</p>
            <ul className="space-y-1 text-blue-600">
              <li><a href="https://www.gov.br/esocial/pt-br" target="_blank" rel="noopener noreferrer" className="hover:underline">→ eSocial</a></li>
              <li><a href="https://www.tst.jus.br" target="_blank" rel="noopener noreferrer" className="hover:underline">→ TST - Tribunal do Trabalho</a></li>
              <li><a href="http://www.portaldaindustria.com.br/cni/" target="_blank" rel="noopener noreferrer" className="hover:underline">→ CNI - Confederação Nacional</a></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-gray-800 mb-2">📖 Legislação</p>
            <ul className="space-y-1 text-blue-600">
              <li><a href="https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm" target="_blank" rel="noopener noreferrer" className="hover:underline">→ CLT - Consolidação das Leis</a></li>
              <li><a href="https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm" target="_blank" rel="noopener noreferrer" className="hover:underline">→ Lei 8.213/91 (Benefícios INSS)</a></li>
              <li><a href="https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm" target="_blank" rel="noopener noreferrer" className="hover:underline">→ Constituição Federal</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaborRights;
