
import React, { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts'
import {Package, TrendingUp, DollarSign, AlertCircle, Factory, Layers, ShoppingCart, Target, Eye, EyeOff} from 'lucide-react'
import { useProdutos } from '../hooks/useProdutos'
import { useFichasTecnicas } from '../hooks/useFichasTecnicas'

const Dashboard: React.FC = () => {
  const { produtos } = useProdutos()
  const { fichasTecnicas } = useFichasTecnicas()
  const [mostrarProdutosAtivos, setMostrarProdutosAtivos] = useState(true)

  // ✅ TODAS AS MÉTRICAS BASEADAS EXCLUSIVAMENTE NOS PRODUTOS REAIS
  const totalProdutos = produtos.length
  const produtosAtivos = mostrarProdutosAtivos ? totalProdutos : 0
  
  // ✅ FATURAMENTO: Soma dos preços finais dos produtos reais
  const faturamentoProdutos = produtos.reduce((sum, produto) => sum + produto.precoFinal, 0)
  const totalFaturamento = mostrarProdutosAtivos ? faturamentoProdutos : 0
  
  // ✅ CUSTOS: Baseados nos produtos reais
  const custoTotalProdutos = produtos.reduce((sum, produto) => 
    sum + produto.custoProdução + produto.custoOperacional + produto.custoMateriasPrimas + produto.despesas, 0
  )
  
  // ✅ EFICIÊNCIA: Baseada nos produtos reais
  const eficienciaOperacional = mostrarProdutosAtivos && faturamentoProdutos > 0 
    ? ((faturamentoProdutos - custoTotalProdutos) / faturamentoProdutos * 100)
    : 0

  // ✅ MARGEM MÉDIA: Baseada nos produtos reais
  const margemMediaProdutos = produtos.length > 0 
    ? produtos.reduce((sum, produto) => sum + produto.margemLucro, 0) / produtos.length
    : 0

  // ✅ MÉTRICAS DE FICHAS: Contagem real das fichas existentes (sem dados fictícios)
  const fichasAtivasReais = fichasTecnicas.filter(ficha => ficha.status === 'ativo').length
  const fichasRevisaoReais = fichasTecnicas.filter(ficha => ficha.status === 'revisao').length
  const fichasInativasReais = fichasTecnicas.filter(ficha => ficha.status === 'inativo').length
  const totalFichasReais = fichasTecnicas.length
  
  // ✅ PRODUTOS SEM FICHA: Todos os produtos, já que não há fichas reais
  const produtosSemFicha = produtos.filter(produto => 
    !fichasTecnicas.some(ficha => ficha.produtoId === produto._id)
  ).length

  // ✅ DADOS PARA GRÁFICO DE BARRAS: Top 5 produtos por preço final
  const dadosBarras = produtos
    .sort((a, b) => b.precoFinal - a.precoFinal)
    .slice(0, 5)
    .map(produto => ({
      nome: produto.descricao.substring(0, 20) + '...',
      faturamento: produto.precoFinal,
      margem: produto.margemLucro,
      custoTotal: produto.custoProdução + produto.custoOperacional + produto.custoMateriasPrimas + produto.despesas
    }))

  // ✅ DISTRIBUIÇÃO DE CUSTOS: Baseada exclusivamente nos produtos reais
  const dadosPizza = [
    { 
      name: 'Produção', 
      value: produtos.reduce((sum, p) => sum + p.custoProdução, 0),
      color: '#3B82F6',
      percentual: custoTotalProdutos > 0 ? (produtos.reduce((sum, p) => sum + p.custoProdução, 0) / custoTotalProdutos * 100).toFixed(1) : '0'
    },
    { 
      name: 'Operacional', 
      value: produtos.reduce((sum, p) => sum + p.custoOperacional, 0),
      color: '#10B981',
      percentual: custoTotalProdutos > 0 ? (produtos.reduce((sum, p) => sum + p.custoOperacional, 0) / custoTotalProdutos * 100).toFixed(1) : '0'
    },
    { 
      name: 'Matérias-Primas', 
      value: produtos.reduce((sum, p) => sum + p.custoMateriasPrimas, 0),
      color: '#F59E0B',
      percentual: custoTotalProdutos > 0 ? (produtos.reduce((sum, p) => sum + p.custoMateriasPrimas, 0) / custoTotalProdutos * 100).toFixed(1) : '0'
    },
    { 
      name: 'Despesas', 
      value: produtos.reduce((sum, p) => sum + p.despesas, 0),
      color: '#EF4444',
      percentual: custoTotalProdutos > 0 ? (produtos.reduce((sum, p) => sum + p.despesas, 0) / custoTotalProdutos * 100).toFixed(1) : '0'
    }
  ]

  // ✅ DADOS PARA LINHA: Margem por produto real
  const dadosLinha = produtos.map((produto, index) => ({
    produto: produto.codigo || `P${index + 1}`,
    margem: produto.margemLucro,
    eficiencia: produto.precoFinal > 0 
      ? ((produto.precoFinal - (produto.custoProdução + produto.custoOperacional + produto.custoMateriasPrimas + produto.despesas)) / produto.precoFinal * 100)
      : 0
  }))

  // ✅ DISTRIBUIÇÃO POR TIPO: Baseada nos produtos reais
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
          <div className="flex items-center gap-4">
            {/* ✅ CONTROLE DE VISIBILIDADE */}
            <div className="flex items-center gap-2 bg-gray-800 px-4 py-2 rounded-lg border border-gray-600">
              <button
                onClick={() => setMostrarProdutosAtivos(!mostrarProdutosAtivos)}
                className={`flex items-center gap-2 px-3 py-1 rounded transition-colors ${
                  mostrarProdutosAtivos 
                    ? 'bg-green-600 text-white' 
                    : 'bg-red-600 text-white'
                }`}
              >
                {mostrarProdutosAtivos ? (
                  <>
                    <Eye className="w-4 h-4" />
                    Produtos Ativos
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" />
                    Produtos Ocultos
                  </>
                )}
              </button>
              <span className="text-sm text-gray-400">
                {mostrarProdutosAtivos ? 'Visível' : 'Oculto'}
              </span>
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
      </div>

      <div className="p-6 space-y-8">
        {/* ✅ MÉTRICAS PRINCIPAIS - Todas baseadas nos produtos reais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* TOTAL DE PRODUTOS */}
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

          {/* PRODUTOS ATIVOS */}
          <div className={`bg-gradient-to-br rounded-xl p-6 shadow-lg transition-all duration-300 ${
            mostrarProdutosAtivos 
              ? 'from-green-600 to-green-800' 
              : 'from-gray-600 to-gray-800 opacity-50'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${
                  mostrarProdutosAtivos ? 'text-green-100' : 'text-gray-300'
                }`}>
                  Produtos Ativos
                </p>
                <p className="text-3xl font-bold text-white">{produtosAtivos}</p>
                <p className={`text-sm mt-1 ${
                  mostrarProdutosAtivos ? 'text-green-200' : 'text-gray-400'
                }`}>
                  {mostrarProdutosAtivos ? 'Todos disponíveis' : 'Ocultos pelo usuário'}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                mostrarProdutosAtivos ? 'bg-green-500' : 'bg-gray-500'
              }`}>
                <Factory className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* FATURAMENTO TOTAL */}
          <div className={`bg-gradient-to-br rounded-xl p-6 shadow-lg transition-all duration-300 ${
            mostrarProdutosAtivos 
              ? 'from-purple-600 to-purple-800' 
              : 'from-gray-600 to-gray-800 opacity-50'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${
                  mostrarProdutosAtivos ? 'text-purple-100' : 'text-gray-300'
                }`}>
                  Faturamento Total
                </p>
                <p className="text-3xl font-bold text-white">
                  R$ {totalFaturamento.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className={`text-sm mt-1 ${
                  mostrarProdutosAtivos ? 'text-purple-200' : 'text-gray-400'
                }`}>
                  {mostrarProdutosAtivos ? 'Soma dos preços finais' : 'Oculto pelo usuário'}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                mostrarProdutosAtivos ? 'bg-purple-500' : 'bg-gray-500'
              }`}>
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* EFICIÊNCIA OPERACIONAL */}
          <div className={`bg-gradient-to-br rounded-xl p-6 shadow-lg transition-all duration-300 ${
            mostrarProdutosAtivos 
              ? 'from-orange-600 to-orange-800' 
              : 'from-gray-600 to-gray-800 opacity-50'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${
                  mostrarProdutosAtivos ? 'text-orange-100' : 'text-gray-300'
                }`}>
                  Eficiência Operacional
                </p>
                <p className="text-3xl font-bold text-white">
                  {eficienciaOperacional.toFixed(1)}%
                </p>
                <p className={`text-sm mt-1 ${
                  mostrarProdutosAtivos ? 'text-orange-200' : 'text-gray-400'
                }`}>
                  {mostrarProdutosAtivos ? 'Margem sobre custos' : 'Oculto pelo usuário'}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                mostrarProdutosAtivos ? 'bg-orange-500' : 'bg-gray-500'
              }`}>
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* ✅ MÉTRICAS DE STATUS - Agora mostra a realidade: 0 fichas ativas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-white">Fichas Ativas</h3>
            </div>
            <p className="text-2xl font-bold text-green-400">{fichasAtivasReais}</p>
            <p className="text-gray-400 text-sm">
              {fichasAtivasReais === 0 ? 'Nenhuma ficha ativa' : 'Fichas em produção'}
            </p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-white">Em Revisão</h3>
            </div>
            <p className="text-2xl font-bold text-yellow-400">{fichasRevisaoReais}</p>
            <p className="text-gray-400 text-sm">
              {fichasRevisaoReais === 0 ? 'Nenhuma em revisão' : 'Aguardando análise'}
            </p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-white">Fichas Inativas</h3>
            </div>
            <p className="text-2xl font-bold text-red-400">{fichasInativasReais}</p>
            <p className="text-gray-400 text-sm">
              {fichasInativasReais === 0 ? 'Nenhuma inativa' : 'Fora de produção'}
            </p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-semibold text-white">Sem Ficha</h3>
            </div>
            <p className="text-2xl font-bold text-orange-400">{produtosSemFicha}</p>
            <p className="text-gray-400 text-sm">
              {produtosSemFicha === totalProdutos ? 'Todos precisam de ficha' : 'Precisam de análise'}
            </p>
          </div>
        </div>

        {/* ✅ MÉTRICAS SECUNDÁRIAS - Baseadas nos produtos reais */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Margem Média</h3>
            </div>
            <p className="text-2xl font-bold text-blue-400">{margemMediaProdutos.toFixed(1)}%</p>
            <p className="text-gray-400 text-sm">Margem média dos produtos</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <Layers className="w-5 h-5 text-green-400" />
              <h3 className="text-lg font-semibold text-white">Custo Total</h3>
            </div>
            <p className="text-2xl font-bold text-green-400">
              R$ {custoTotalProdutos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-gray-400 text-sm">Custo de produção total</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <ShoppingCart className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">Ticket Médio</h3>
            </div>
            <p className="text-2xl font-bold text-purple-400">
              R$ {totalProdutos > 0 ? (faturamentoProdutos / totalProdutos).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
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
              Top 5 Produtos por Preço Final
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
                    name === 'faturamento' ? 'Preço Final' : 'Custo Total'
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
              Distribuição de Custos dos Produtos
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

        {/* ✅ TABELA DE PRODUTOS - Baseada nos produtos reais */}
        <div className="bg-gray-800 rounded-xl border border-gray-700">
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-400" />
              Produtos Cadastrados ({totalProdutos} produtos)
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
