
import React, { useState, useEffect } from 'react'
import { useProdutos } from '../hooks/useProdutos'
import { useFichasTecnicas } from '../hooks/useFichasTecnicas'

const FichaTecnica: React.FC = () => {
  const { produtos } = useProdutos()
  const { fichasTecnicas, buscarFichaPorProduto } = useFichasTecnicas()
  const [produtoSelecionado, setProdutoSelecionado] = useState<string>('')
  const [fichaTecnica, setFichaTecnica] = useState<any>(null)

  useEffect(() => {
    if (produtoSelecionado && produtos.length > 0) {
      const produto = produtos.find(p => p._id === produtoSelecionado)
      const ficha = buscarFichaPorProduto(produtoSelecionado)
      
      if (produto) {
        // Se não existe ficha técnica, criar uma baseada no produto
        const fichaData = ficha || {
          produtoId: produto._id,
          custoProdução: produto.custoProdução,
          custoOperacional: produto.custoOperacional,
          custoMateriasPrimas: produto.custoMateriasPrimas,
          despesas: produto.despesas,
          margemLucro: produto.margemLucro,
          faturamento: produto.precoFinal,
          status: 'ativo'
        }
        
        // Calcular percentuais
        const total = fichaData.custoProdução + fichaData.custoOperacional + fichaData.custoMateriasPrimas + fichaData.despesas
        const percentuais = {
          percentualCustoProdução: total > 0 ? (fichaData.custoProdução / total * 100) : 0,
          percentualCustoOperacional: total > 0 ? (fichaData.custoOperacional / total * 100) : 0,
          percentualCustoMateriasPrimas: total > 0 ? (fichaData.custoMateriasPrimas / total * 100) : 0,
          percentualDespesas: total > 0 ? (fichaData.despesas / total * 100) : 0
        }
        
        setFichaTecnica({ ...fichaData, ...percentuais, produto })
      }
    } else {
      setFichaTecnica(null)
    }
  }, [produtoSelecionado, produtos, fichasTecnicas, buscarFichaPorProduto])

  const formatarMoeda = (valor: number) => {
    return `R$ ${valor.toFixed(2)}`
  }

  const formatarPercentual = (valor: number) => {
    return `${valor.toFixed(1)}%`
  }

  const getCorStatus = (percentual: number) => {
    if (percentual >= 40) return 'text-red-400'
    if (percentual >= 20) return 'text-yellow-400'
    return 'text-green-400'
  }

  const getCorBarra = (percentual: number) => {
    if (percentual >= 40) return 'bg-red-500'
    if (percentual >= 20) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  return (
    <div className="min-h-screen bg-[#0B1426] text-white">
      {/* Header */}
      <div className="border-b border-gray-700 p-6">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <span className="text-sm font-bold">FT</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-blue-400">FICHA TÉCNICA DE DESEMPENHO DO PRODUTO</h1>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Seletor de Produto */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Selecionar Produto</label>
          <select
            value={produtoSelecionado}
            onChange={(e) => setProdutoSelecionado(e.target.value)}
            className="w-full max-w-md px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Escolha um produto...</option>
            {produtos.map((produto) => (
              <option key={produto._id} value={produto._id}>
                {produto.codigo} - {produto.descricao}
              </option>
            ))}
          </select>
        </div>

        {fichaTecnica && (
          <div className="space-y-6">
            {/* Tabela Principal de Custos - IDÊNTICA À IMAGEM */}
            <div className="bg-gray-800 rounded-lg border border-gray-600 overflow-hidden">
              {/* Header da Tabela */}
              <div className="grid grid-cols-12 bg-gray-700 text-sm font-medium">
                <div className="col-span-3 p-3 border-r border-gray-600">ITEM</div>
                <div className="col-span-2 p-3 border-r border-gray-600 text-center">ESPECIFICADO</div>
                <div className="col-span-2 p-3 border-r border-gray-600 text-center">APLICADO</div>
                <div className="col-span-2 p-3 border-r border-gray-600 text-center">PRODUÇÃO</div>
                <div className="col-span-2 p-3 border-r border-gray-600 text-center">PREÇO - C</div>
                <div className="col-span-1 p-3 text-center">LUCRO</div>
              </div>

              {/* Linhas de Dados */}
              <div className="divide-y divide-gray-600">
                {/* Custo de Produção */}
                <div className="grid grid-cols-12 text-sm">
                  <div className="col-span-3 p-3 border-r border-gray-600 bg-blue-900">
                    CUSTO DE PRODUÇÃO
                  </div>
                  <div className="col-span-2 p-3 border-r border-gray-600 text-center">
                    {formatarPercentual(fichaTecnica.percentualCustoProdução)}
                  </div>
                  <div className="col-span-2 p-3 border-r border-gray-600 text-center">
                    {formatarPercentual(fichaTecnica.percentualCustoProdução)}
                  </div>
                  <div className="col-span-2 p-3 border-r border-gray-600 text-center">
                    {formatarPercentual(fichaTecnica.percentualCustoProdução)}
                  </div>
                  <div className="col-span-2 p-3 border-r border-gray-600 text-center">
                    {formatarPercentual(fichaTecnica.percentualCustoProdução)}
                  </div>
                  <div className="col-span-1 p-3 text-center">
                    {formatarPercentual(fichaTecnica.percentualCustoProdução)}
                  </div>
                </div>

                {/* Detalhes dos Custos */}
                {[
                  { label: 'INSUMOS', valor: fichaTecnica.custoMateriasPrimas, percentual: fichaTecnica.percentualCustoMateriasPrimas },
                  { label: 'PESSOAL', valor: fichaTecnica.custoProdução * 0.4, percentual: fichaTecnica.percentualCustoProdução * 0.4 },
                  { label: 'CUSTOS OPERACIONAIS', valor: fichaTecnica.custoOperacional, percentual: fichaTecnica.percentualCustoOperacional },
                  { label: 'DESPESAS', valor: fichaTecnica.despesas, percentual: fichaTecnica.percentualDespesas },
                  { label: 'MARGEM LUCRO', valor: fichaTecnica.faturamento - (fichaTecnica.custoProdução + fichaTecnica.custoOperacional + fichaTecnica.custoMateriasPrimas + fichaTecnica.despesas), percentual: fichaTecnica.margemLucro }
                ].map((item, index) => (
                  <div key={index} className="grid grid-cols-12 text-sm">
                    <div className="col-span-3 p-3 border-r border-gray-600 pl-6">
                      {item.label}
                    </div>
                    <div className="col-span-2 p-3 border-r border-gray-600 text-center">
                      {formatarPercentual(item.percentual)}
                    </div>
                    <div className="col-span-2 p-3 border-r border-gray-600 text-center">
                      {formatarPercentual(item.percentual)}
                    </div>
                    <div className="col-span-2 p-3 border-r border-gray-600 text-center">
                      {formatarPercentual(item.percentual)}
                    </div>
                    <div className="col-span-2 p-3 border-r border-gray-600 text-center">
                      {formatarPercentual(item.percentual)}
                    </div>
                    <div className="col-span-1 p-3 text-center">
                      {formatarPercentual(item.percentual)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Totais */}
              <div className="grid grid-cols-12 bg-gray-700 text-sm font-bold border-t-2 border-gray-500">
                <div className="col-span-3 p-3 border-r border-gray-600">TOTAL</div>
                <div className="col-span-2 p-3 border-r border-gray-600 text-center">100%</div>
                <div className="col-span-2 p-3 border-r border-gray-600 text-center">100%</div>
                <div className="col-span-2 p-3 border-r border-gray-600 text-center">100%</div>
                <div className="col-span-2 p-3 border-r border-gray-600 text-center">100%</div>
                <div className="col-span-1 p-3 text-center">100%</div>
              </div>
            </div>

            {/* Cards de Resumo Financeiro - IDÊNTICOS À IMAGEM */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { 
                  titulo: 'CARIANO', 
                  valor: fichaTecnica.faturamento, 
                  cor: 'bg-yellow-600',
                  percentual: fichaTecnica.margemLucro 
                },
                { 
                  titulo: 'PRODUÇÃO', 
                  valor: fichaTecnica.custoProdução, 
                  cor: 'bg-blue-600',
                  percentual: fichaTecnica.percentualCustoProdução 
                },
                { 
                  titulo: 'PREÇO - C', 
                  valor: fichaTecnica.custoOperacional, 
                  cor: 'bg-purple-600',
                  percentual: fichaTecnica.percentualCustoOperacional 
                },
                { 
                  titulo: 'LUCRO', 
                  valor: fichaTecnica.faturamento - (fichaTecnica.custoProdução + fichaTecnica.custoOperacional + fichaTecnica.custoMateriasPrimas + fichaTecnica.despesas), 
                  cor: 'bg-green-600',
                  percentual: fichaTecnica.margemLucro 
                }
              ].map((card, index) => (
                <div key={index} className="bg-gray-800 rounded-lg p-6 border border-gray-600">
                  <div className="text-center">
                    <h3 className="text-sm font-medium text-gray-400 mb-2">{card.titulo}</h3>
                    <div className={`w-full h-24 ${card.cor} rounded-lg flex items-center justify-center mb-4`}>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-white">
                          {formatarMoeda(card.valor)}
                        </div>
                        <div className="text-sm text-gray-200">
                          {formatarPercentual(card.percentual)}
                        </div>
                      </div>
                    </div>
                    
                    {/* Indicadores de Status */}
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-400">FATURAMENTO</span>
                        <span className="text-green-400">R$ {fichaTecnica.faturamento.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">APROVEITAMENTO</span>
                        <span className="text-green-400">
                          {((card.valor / fichaTecnica.faturamento) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Indicadores de Performance */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Indicadores de Performance</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { 
                    label: 'Custo de Produção', 
                    valor: fichaTecnica.custoProdução, 
                    percentual: fichaTecnica.percentualCustoProdução,
                    status: 'ESPECIFICADO'
                  },
                  { 
                    label: 'Custo Operacional', 
                    valor: fichaTecnica.custoOperacional, 
                    percentual: fichaTecnica.percentualCustoOperacional,
                    status: 'APLICADO'
                  },
                  { 
                    label: 'Matérias-Primas', 
                    valor: fichaTecnica.custoMateriasPrimas, 
                    percentual: fichaTecnica.percentualCustoMateriasPrimas,
                    status: 'APLICADO'
                  },
                  { 
                    label: 'Despesas', 
                    valor: fichaTecnica.despesas, 
                    percentual: fichaTecnica.percentualDespesas,
                    status: 'APLICADO'
                  }
                ].map((indicador, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{indicador.label}</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm ${getCorStatus(indicador.percentual)}`}>
                          {formatarPercentual(indicador.percentual)}
                        </span>
                        <span className="text-xs bg-green-600 px-2 py-1 rounded">
                          {indicador.status}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${getCorBarra(indicador.percentual)}`}
                        style={{ width: `${Math.min(indicador.percentual, 100)}%` }}
                      ></div>
                    </div>
                    <div className="text-right text-sm text-gray-400">
                      {formatarMoeda(indicador.valor)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Informações do Produto */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Informações do Produto</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Código:</span>
                  <span className="ml-2 font-medium">{fichaTecnica.produto.codigo}</span>
                </div>
                <div>
                  <span className="text-gray-400">Descrição:</span>
                  <span className="ml-2 font-medium">{fichaTecnica.produto.descricao}</span>
                </div>
                <div>
                  <span className="text-gray-400">Categoria:</span>
                  <span className="ml-2 font-medium">{fichaTecnica.produto.categoria}</span>
                </div>
                <div>
                  <span className="text-gray-400">Unidade:</span>
                  <span className="ml-2 font-medium">{fichaTecnica.produto.unidade}</span>
                </div>
                <div>
                  <span className="text-gray-400">Preço Final:</span>
                  <span className="ml-2 font-medium text-green-400">
                    {formatarMoeda(fichaTecnica.produto.precoFinal)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Margem de Lucro:</span>
                  <span className="ml-2 font-medium text-blue-400">
                    {formatarPercentual(fichaTecnica.margemLucro)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {!fichaTecnica && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg">
              Selecione um produto para visualizar a ficha técnica
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default FichaTecnica
