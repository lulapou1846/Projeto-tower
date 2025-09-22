
import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts'
import {Package, TrendingUp, DollarSign, AlertCircle, Factory, Layers, ShoppingCart, Target} from 'lucide-react'
import { useProdutos } from '../hooks/useProdutos'
import { useFichasTecnicas } from '../hooks/useFichasTecnicas'

const Dashboard: React.FC = () => {
  const { produtos } = useProdutos()
  const { fichasTecnicas } = useFichasTecnicas()

  // ✅ CORREÇÃO: Cálculos corrigidos para métricas precisas
  const totalProdutos = produtos.length
  const totalFaturamento = fichasTecnicas.reduce((sum, ficha) => sum + ficha.faturamento, 0)
  const margemMediaLucro = fichasTecnicas.length > 0 
    ? fichasTecnicas.reduce((sum, ficha) => sum + ficha.margemLucro, 0) / fichasTecnicas.length
    : 0
  
  // ✅ CORREÇÃO: Contagem correta de produtos ativos
  // Conta apenas produtos que têm fichas técnicas com status 'ativo'
  const produtosAtivos = fichasTecnicas.filter(ficha => ficha.status === 'ativo').length
  
  const custoTotalProducao = fichasTecnicas.reduce((sum, ficha) => sum + ficha.custoProdução, 0)
  const eficienciaOperacional = totalFaturamento > 0 ? ((totalFaturamento - custoTotalProducao) / totalFaturamento * 100) : 0

  // ✅ ADIÇÃO: Métricas detalhadas para debug
  const produtosSemFicha = produtos.filter(produto => 
    !fichasTecnicas.some(ficha => ficha.produtoId === produto._id)
  ).length
  
  const fichasRevisao = fichasTecnicas.filter(ficha => ficha.status === 'revisao').length
  const fichasInativas = fichasTecnicas.filter(ficha => ficha.status === 'inativo').length

  // Dados para gráfico de barras - Top 5 produtos por faturamento
  const dadosBarras = fichasTecnicas
    .sort((a, b) => b.faturamento - a.faturamento)
    .slice(0, 5)
    .map(ficha => {
      const produto = produtos.find(p => p._id === ficha.produtoId)
      return {
        nome: produto?.descricao.substring(0, 20) + '...' || 'Produto',
        faturamento: ficha.faturamento,
        margem: ficha.margemLucro,
        custoTotal: ficha.custoProdução + ficha.custoOperacional + ficha.custoMateriasPrimas + ficha.despesas
      }
    })

  // Dados para gráfico de pizza - Distribuição de custos
  const custoTotal = fichasTecnicas.reduce((sum, ficha) => 
    sum + ficha.custoProdução + ficha.custoOperacional + ficha.custoMateriasPrimas + ficha.despesas, 0)

  const dadosPizza = [
    { 
      name: 'Produção', 
      value: fichasTecnicas.reduce((sum, f) => sum + f.custoProdução, 0),
      color: '#3B82F6',
      percentual: custoTotal > 0 ? (fichasTecnicas.reduce((sum, f) => sum + f.custoProdução, 0) / custoTotal * 100).toFixed(1) : '0'
    },
    { 
      name: 'Operacional', 
      value: fichasTecnicas.reduce((sum, f) => sum + f.custoOperacional, 0),
      color: '#10B981',
      percentual: custoTotal > 0 ? (fichasTecnicas.reduce((sum, f) => sum + f.custoOperacional, 0) / custoTotal * 100).toFixed(1) : '0'
    },
    { 
      name: 'Matérias-Primas', 
      value: fichasTecnicas.reduce((sum, f) => sum + f.custoMateriasPrimas, 0),
      color: '#F59E0B',
      percentual: custoTotal > 0 ? (fichasTecnicas.reduce((sum, f) => sum + f.custoMateriasPrimas, 0) / custoTotal * 100).toFixed(1) : '0'
    },
    { 
      name: 'Despesas', 
      value: fichasTecnicas.reduce((sum, f) => sum + f.despesas, 0),
      color: '#EF4444',
      percentual: custoTotal > 0 ? (fichasTecnicas.reduce((sum, f) => sum + f.despesas, 0) / custoTotal * 100).toFixed(1) : '0'
    }
  ]

  // Dados para gráfico de linha - Tendência de margem por produto
  const dadosLinha = fichasTecnicas.map((ficha, index) => {
    const produto = produtos.find(p => p._id === ficha.produtoId)
    return {
      produto: produto?.codigo || `P${index + 1}`,
      margem: ficha.margemLucro,
      eficiencia: ((ficha.faturamento - (ficha.custoProdução + ficha.custoOperacional + ficha.custoMateriasPrimas + ficha.despesas)) / ficha.faturamento * 100)
    }
  })

  // Dados para gráfico de área - Distribuição por tipo de produto
  const distribuicaoTipos = produtos.reduce((acc, produto) => {
    const tipo = produto.tipo
    if (!acc[tipo]) {
      acc[tipo] = { tipo, quantidade: 0, valor: 0 }
    }
    acc[tipo].quantidade += 1
    acc[tipo].valor += produto.precoFinal
    return acc
  }, {} as Record<string, any>)

  const dadosArea = Object.values(distribuicaoTipos)

  return (
    <div className="min-h-screen bg-[#0B1426] text-white">
      {/* Header */}
      <div className="border-b border-gray-700 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-blue-400">DASHBOARD</h1>
            <p className="text-gray-400 mt-1">Visão geral do sistema de gestão industrial</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Última atualização</p>
            <p className="text-lg font-medium text-blue-400">
              {new Date().toLocaleDateString('pt-BR', { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* ✅ CORREÇÃO: Métricas principais com contagem correta */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total de Produtos</p>
                <p className="text-3xl font-bold text-white">{totalProdutos}</p>
                <p className="text-blue-200 text-sm mt-1">Produtos cadastrados</p>
              </div>
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Produtos Ativos</p>
                <p className="text-3xl font-bold text-white">{produtosAtivos}</p>
                <p className="text-green-200 text-sm mt-1">Com fichas ativas</p>
              </div>
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                <Factory className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Faturamento Total</p>
                <p className="text-3xl font-bold text-white">
                  R$ {totalFaturamento.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-purple-200 text-sm mt-1">Receita projetada</p>
              </div>
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-600 to-orange-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Eficiência Operacional</p>
                <p className="text-3xl font-bold text-white">
                  {eficienciaOperacional.toFixed(1)}%
                </p>
                <p className="text-orange-200 text-sm mt-1">Performance geral</p>
              </div>
              <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* ✅ ADIÇÃO: Métricas de status detalhadas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-white">Ativos</h3>
            </div>
            <p className="text-2xl font-bold text-green-400">{produtosAtivos}</p>
            <p className="text-gray-400 text-sm">Produtos em produção</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-white">Em Revisão</h3>
            </div>
            <p className="text-2xl font-bold text-yellow-400">{fichasRevisao}</p>
            <p className="text-gray-400 text-sm">Aguardando análise</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-white">Inativos</h3>
            </div>
            <p className="text-2xl font-bold text-red-400">{fichasInativas}</p>
            <p className="text-gray-400 text-sm">Fora de produção</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-semibold text-white">Sem Ficha</h3>
            </div>
            <p className="text-2xl font-bold text-orange-400">{produtosSemFicha}</p>
            <p className="text-gray-400 text-sm">Precisam de análise</p>
          </div>
        </div>

        {/* Métricas secundárias */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Margem Média</h3>
            </div>
            <p className="text-2xl font-bold text-blue-400">{margemMediaLucro.toFixed(1)}%</p>
            <p className="text-gray-400 text-sm">Lucro médio dos produtos</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <Layers className="w-5 h-5 text-green-400" />
              <h3 className="text-lg font-semibold text-white">Custo Total</h3>
            </div>
            <p className="text-2xl font-bold text-green-400">
              R$ {custoTotalProducao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-gray-400 text-sm">Custo de produção total</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <ShoppingCart className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">Ticket Médio</h3>
            </div>
            <p className="text-2xl font-bold text-purple-400">
              R$ {totalProdutos > 0 ? (totalFaturamento / totalProdutos).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
            </p>
            <p className="text-gray-400 text-sm">Valor médio por produto</p>
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Gráfico de Barras - Top Produtos */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <BarChart className="w-5 h-5 text-blue-400" />
              Top 5 Produtos por Faturamento
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dadosBarras}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="nome" 
                  fontSize={12}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  stroke="#9CA3AF"
                />
                <YAxis 
                  fontSize={12}
                  tickFormatter={(value) => `R$ ${value.toFixed(0)}`}
                  stroke="#9CA3AF"
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 
                    name === 'faturamento' ? 'Faturamento' : 'Custo Total'
                  ]}
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Bar dataKey="faturamento" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="custoTotal" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico de Pizza - Distribuição de Custos */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-green-400" />
              Distribuição de Custos
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dadosPizza}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percentual }) => `${name}: ${percentual}%`}
                  labelLine={false}
                  fontSize={12}
                >
                  {dadosPizza.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [
                    `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 
                    'Custo'
                  ]}
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico de Linha - Margem por Produto */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              Margem de Lucro por Produto
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dadosLinha}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="produto" 
                  fontSize={12}
                  stroke="#9CA3AF"
                />
                <YAxis 
                  fontSize={12}
                  tickFormatter={(value) => `${value}%`}
                  stroke="#9CA3AF"
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    `${value.toFixed(1)}%`, 
                    name === 'margem' ? 'Margem de Lucro' : 'Eficiência'
                  ]}
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="margem" 
                  stroke="#8B5CF6" 
                  strokeWidth={3}
                  dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="eficiencia" 
                  stroke="#10B981" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico de Área - Distribuição por Tipo */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <Layers className="w-5 h-5 text-yellow-400" />
              Distribuição por Tipo de Produto
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={dadosArea}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="tipo" 
                  fontSize={12}
                  stroke="#9CA3AF"
                />
                <YAxis 
                  fontSize={12}
                  stroke="#9CA3AF"
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    name === 'quantidade' ? value : `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 
                    name === 'quantidade' ? 'Quantidade' : 'Valor Total'
                  ]}
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="quantidade" 
                  stackId="1"
                  stroke="#F59E0B" 
                  fill="#F59E0B"
                  fillOpacity={0.6}
                />
                <Area 
                  type="monotone" 
                  dataKey="valor" 
                  stackId="2"
                  stroke="#06B6D4" 
                  fill="#06B6D4"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabela de produtos recentes */}
        <div className="bg-gray-800 rounded-xl border border-gray-700">
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-400" />
              Produtos Recentes
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Código
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Descrição
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Categoria
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Preço Final
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Margem
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {produtos.slice(0, 8).map((produto) => {
                  const ficha = fichasTecnicas.find(f => f.produtoId === produto._id)
                  return (
                    <tr key={produto._id} className="hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-400">
                        {produto.codigo}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                        {produto.descricao}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {produto.categoria}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400 font-medium">
                        R$ {produto.precoFinal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-400 font-medium">
                        {produto.margemLucro.toFixed(1)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          ficha?.status === 'ativo' 
                            ? 'bg-green-900 text-green-200 border border-green-700'
                            : ficha?.status === 'revisao'
                            ? 'bg-yellow-900 text-yellow-200 border border-yellow-700'
                            : 'bg-gray-700 text-gray-300 border border-gray-600'
                        }`}>
                          {ficha?.status || 'Sem ficha'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
