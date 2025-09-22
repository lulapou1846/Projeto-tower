
import React, { useState } from 'react'
import {Search, Plus, Edit, Trash2, Package, FileText, Tag, Grid, Filter, Download, Upload} from 'lucide-react'
import { useProdutos, Produto } from '../hooks/useProdutos'
import { useFichasTecnicas } from '../hooks/useFichasTecnicas'
import toast from 'react-hot-toast'

const Cadastramento: React.FC = () => {
  const { produtos, loading, criarProduto, atualizarProduto, excluirProduto } = useProdutos()
  const { criarFichaPorProduto } = useFichasTecnicas()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Produto | null>(null)
  const [formLoading, setFormLoading] = useState(false)

  // Filtrar produtos por busca e filtros
  const produtosFiltrados = produtos.filter(produto => {
    const matchesSearch = produto.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         produto.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         produto.categoria.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesType = !filterType || produto.tipo === filterType
    const matchesCategory = !filterCategory || produto.categoria.toLowerCase().includes(filterCategory.toLowerCase())
    
    return matchesSearch && matchesType && matchesCategory
  })

  // Estatísticas avançadas
  const totalItens = produtos.length
  const totalProdutos = produtos.filter(p => p.tipo === 'produto-acabado').length
  const totalInsumos = produtos.filter(p => p.tipo === 'insumo').length
  const totalMateriasPrimas = produtos.filter(p => p.tipo === 'materia-prima').length
  const totalComponentes = produtos.filter(p => p.tipo === 'componente').length
  const totalCategorias = new Set(produtos.map(p => p.categoria)).size
  const valorTotalEstoque = produtos.reduce((sum, p) => sum + p.precoFinal, 0)
  const margemMediaGeral = produtos.length > 0 ? produtos.reduce((sum, p) => sum + p.margemLucro, 0) / produtos.length : 0

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormLoading(true)
    
    try {
      const formData = new FormData(event.currentTarget)
      
      const produtoData = {
        codigo: formData.get('codigo') as string,
        descricao: formData.get('descricao') as string,
        tipo: formData.get('tipo') as string,
        categoria: formData.get('categoria') as string,
        unidade: formData.get('unidade') as string,
        custoProdução: Number(formData.get('custoProdução')),
        custoOperacional: Number(formData.get('custoOperacional')),
        custoMateriasPrimas: Number(formData.get('custoMateriasPrimas')),
        despesas: Number(formData.get('despesas')),
        margemLucro: Number(formData.get('margemLucro')),
        qtdEmbalagem: Number(formData.get('qtdEmbalagem')),
        custoEmbalagem: Number(formData.get('custoEmbalagem')),
        creator: 'admin'
      }

      // Validações
      if (!produtoData.codigo || !produtoData.descricao) {
        toast.error('Código e descrição são obrigatórios')
        return
      }

      if (produtoData.custoProdução < 0 || produtoData.custoOperacional < 0 || 
          produtoData.custoMateriasPrimas < 0 || produtoData.despesas < 0) {
        toast.error('Os custos não podem ser negativos')
        return
      }

      if (produtoData.margemLucro < 0 || produtoData.margemLucro > 100) {
        toast.error('A margem de lucro deve estar entre 0% e 100%')
        return
      }

      let produto
      if (editingProduct) {
        produto = await atualizarProduto(editingProduct._id, produtoData)
        toast.success('Produto atualizado e ficha técnica sincronizada!')
      } else {
        // Verificar se código já existe
        const codigoExiste = produtos.some(p => p.codigo === produtoData.codigo)
        if (codigoExiste) {
          toast.error('Já existe um produto com este código')
          return
        }

        produto = await criarProduto(produtoData)
        
        // Criar ficha técnica automaticamente
        try {
          await criarFichaPorProduto(produto)
          toast.success('Produto criado com ficha técnica gerada automaticamente!')
        } catch (error) {
          toast.success('Produto criado! (Ficha técnica pode ser criada manualmente)')
        }
      }

      setShowForm(false)
      setEditingProduct(null)
      
    } catch (error) {
      console.error('Erro no formulário:', error)
      // Error já tratado pelos hooks
    } finally {
      setFormLoading(false)
    }
  }

  const handleEdit = (produto: Produto) => {
    setEditingProduct(produto)
    setShowForm(true)
  }

  const handleDelete = async (produto: Produto) => {
    if (confirm(`Tem certeza que deseja excluir o produto "${produto.descricao}"?\n\nEsta ação não pode ser desfeita.`)) {
      await excluirProduto(produto._id)
    }
  }

  const clearFilters = () => {
    setSearchTerm('')
    setFilterType('')
    setFilterCategory('')
  }

  return (
    <div className="min-h-screen bg-[#0B1426] text-white">
      {/* Header */}
      <div className="border-b border-gray-700 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-blue-400">CADASTRAMENTO</h1>
            <p className="text-gray-400 text-sm mt-1">Gerencie os itens de produtos e insumos industriais</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => toast.info('Funcionalidade de importação em desenvolvimento')}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Importar
            </button>
            <button
              onClick={() => toast.info('Funcionalidade de exportação em desenvolvimento')}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
            <button
              onClick={() => { setEditingProduct(null); setShowForm(true) }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Novo Item
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Filtros e Busca */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por código, descrição ou categoria..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex gap-3">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todos os tipos</option>
                <option value="materia-prima">Matéria Prima</option>
                <option value="produto-acabado">Produto Acabado</option>
                <option value="componente">Componente</option>
                <option value="insumo">Insumo</option>
              </select>
              
              <input
                type="text"
                placeholder="Filtrar categoria"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              
              <button
                onClick={clearFilters}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Limpar
              </button>
            </div>
          </div>
          
          <div className="mt-4 text-sm text-gray-400">
            Mostrando {produtosFiltrados.length} de {totalItens} itens
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
          <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{totalItens}</h3>
                <p className="text-red-100 text-sm font-medium">Total de Itens</p>
                <p className="text-red-200 text-xs mt-1">Todos cadastrados</p>
              </div>
              <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{totalProdutos}</h3>
                <p className="text-blue-100 text-sm font-medium">Produtos</p>
                <p className="text-blue-200 text-xs mt-1">Acabados</p>
              </div>
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-600 to-yellow-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{totalInsumos}</h3>
                <p className="text-yellow-100 text-sm font-medium">Insumos</p>
                <p className="text-yellow-200 text-xs mt-1">Materiais</p>
              </div>
              <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                <Tag className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{totalMateriasPrimas}</h3>
                <p className="text-green-100 text-sm font-medium">Matérias-Primas</p>
                <p className="text-green-200 text-xs mt-1">Base produção</p>
              </div>
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <Grid className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{totalComponentes}</h3>
                <p className="text-purple-100 text-sm font-medium">Componentes</p>
                <p className="text-purple-200 text-xs mt-1">Peças</p>
              </div>
              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{totalCategorias}</h3>
                <p className="text-indigo-100 text-sm font-medium">Categorias</p>
                <p className="text-indigo-200 text-xs mt-1">Classificações</p>
              </div>
              <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
                <Grid className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Métricas Financeiras */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Valor Total do Estoque</h3>
            <p className="text-3xl font-bold text-green-400">
              R$ {valorTotalEstoque.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-gray-400 text-sm mt-2">Soma de todos os produtos cadastrados</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Margem Média Geral</h3>
            <p className="text-3xl font-bold text-blue-400">
              {margemMediaGeral.toFixed(1)}%
            </p>
            <p className="text-gray-400 text-sm mt-2">Margem de lucro média de todos os produtos</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="bg-gray-800 rounded-xl border border-gray-700">
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white">Itens Cadastrados</h3>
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
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Categoria
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Unidade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Qtd Embalagem
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Custo Embalagem
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Preço Final
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Margem
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-8 text-center text-gray-400">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400 mr-3"></div>
                        Carregando produtos...
                      </div>
                    </td>
                  </tr>
                ) : produtosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-8 text-center text-gray-400">
                      {searchTerm || filterType || filterCategory 
                        ? 'Nenhum produto encontrado com os filtros aplicados' 
                        : 'Nenhum produto cadastrado ainda'
                      }
                    </td>
                  </tr>
                ) : (
                  produtosFiltrados.map((produto) => (
                    <tr key={produto._id} className="hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-400">
                        {produto.codigo}
                      </td>
                      <td className="px-6 py-4 text-sm text-white max-w-xs">
                        <div className="truncate" title={produto.descricao}>
                          {produto.descricao}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          produto.tipo === 'produto-acabado' ? 'bg-blue-900 text-blue-200' :
                          produto.tipo === 'materia-prima' ? 'bg-green-900 text-green-200' :
                          produto.tipo === 'componente' ? 'bg-purple-900 text-purple-200' :
                          'bg-yellow-900 text-yellow-200'
                        }`}>
                          {produto.tipo.replace('-', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {produto.categoria}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {produto.unidade}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {produto.qtdEmbalagem}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-orange-400">
                        R$ {produto.custoEmbalagem.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400 font-medium">
                        R$ {produto.precoFinal.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-400 font-medium">
                        {produto.margemLucro.toFixed(1)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(produto)}
                            className="text-blue-400 hover:text-blue-300 transition-colors p-1"
                            title="Editar produto"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(produto)}
                            className="text-red-400 hover:text-red-300 transition-colors p-1"
                            title="Excluir produto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">
                {editingProduct ? 'Editar Produto' : 'Novo Produto'}
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                {editingProduct ? 'Atualize as informações do produto' : 'Preencha os dados para criar um novo produto'}
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Informações Básicas */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Informações Básicas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Código *
                    </label>
                    <input
                      name="codigo"
                      type="text"
                      defaultValue={editingProduct?.codigo || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: PROD-001"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Descrição *
                    </label>
                    <input
                      name="descricao"
                      type="text"
                      defaultValue={editingProduct?.descricao || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Descrição detalhada do produto"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Tipo *
                    </label>
                    <select
                      name="tipo"
                      defaultValue={editingProduct?.tipo || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecionar tipo</option>
                      <option value="materia-prima">Matéria Prima</option>
                      <option value="produto-acabado">Produto Acabado</option>
                      <option value="componente">Componente</option>
                      <option value="insumo">Insumo</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Categoria *
                    </label>
                    <input
                      name="categoria"
                      type="text"
                      defaultValue={editingProduct?.categoria || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Químicos, Eletrônicos"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Unidade *
                    </label>
                    <select
                      name="unidade"
                      defaultValue={editingProduct?.unidade || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecionar unidade</option>
                      <option value="kg">kg</option>
                      <option value="litros">litros</option>
                      <option value="unidade">unidade</option>
                      <option value="metros">metros</option>
                      <option value="toneladas">toneladas</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Embalagem */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Embalagem</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Qtd. por Embalagem *
                    </label>
                    <input
                      name="qtdEmbalagem"
                      type="number"
                      min="1"
                      defaultValue={editingProduct?.qtdEmbalagem || 1}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Custo da Embalagem (R$) *
                    </label>
                    <input
                      name="custoEmbalagem"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editingProduct?.custoEmbalagem || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Custos */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Estrutura de Custos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Custo de Produção (R$) *
                    </label>
                    <input
                      name="custoProdução"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editingProduct?.custoProdução || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Custo Operacional (R$) *
                    </label>
                    <input
                      name="custoOperacional"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editingProduct?.custoOperacional || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Custo de Matérias-Primas (R$) *
                    </label>
                    <input
                      name="custoMateriasPrimas"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editingProduct?.custoMateriasPrimas || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Despesas Gerais (R$) *
                    </label>
                    <input
                      name="despesas"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editingProduct?.despesas || ''}
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Margem de Lucro */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Precificação</h3>
                <div className="max-w-md">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Margem de Lucro (%) *
                  </label>
                  <input
                    name="margemLucro"
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    defaultValue={editingProduct?.margemLucro || ''}
                    required
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-gray-400 text-xs mt-1">O preço final será calculado automaticamente</p>
                </div>
              </div>
              
              <div className="flex gap-4 pt-6 border-t border-gray-700">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2"
                >
                  {formLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                      {editingProduct ? 'Atualizando...' : 'Criando...'}
                    </>
                  ) : (
                    <>
                      {editingProduct ? 'Atualizar' : 'Criar'} Produto
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditingProduct(null) }}
                  disabled={formLoading}
                  className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Cadastramento
