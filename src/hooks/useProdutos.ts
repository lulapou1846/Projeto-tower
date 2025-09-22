
import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

export interface Produto {
  _id: string
  codigo: string
  descricao: string
  tipo: string
  categoria: string
  unidade: string
  custoProdução: number
  custoOperacional: number
  custoMateriasPrimas: number
  despesas: number
  margemLucro: number
  precoFinal: number
  qtdEmbalagem: number
  custoEmbalagem: number
  custoUnitario: number
  creator: string
  createdAt: string
  updatedAt: string
}

export const useProdutos = () => {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [loading, setLoading] = useState(false)

  const calcularPrecoFinal = useCallback((produto: Partial<Produto>) => {
    const custoTotal = (produto.custoProdução || 0) + 
                      (produto.custoOperacional || 0) + 
                      (produto.custoMateriasPrimas || 0) + 
                      (produto.despesas || 0) + 
                      (produto.custoEmbalagem || 0)
    
    const margemDecimal = (produto.margemLucro || 0) / 100
    return Number((custoTotal * (1 + margemDecimal)).toFixed(2))
  }, [])

  const calcularCustoUnitario = useCallback((produto: Partial<Produto>) => {
    const precoFinal = calcularPrecoFinal(produto)
    return Number((precoFinal / (produto.qtdEmbalagem || 1)).toFixed(2))
  }, [calcularPrecoFinal])

  const fetchProdutos = useCallback(async () => {
    setLoading(true)
    try {
      const response = await lumi.entities.produtos.list({
        sort: { createdAt: -1 }
      })
      setProdutos(response.list || [])
    } catch (error) {
      console.error('Erro ao buscar produtos:', error)
      toast.error('Erro ao carregar produtos')
    } finally {
      setLoading(false)
    }
  }, [])

  const criarProduto = async (produtoData: Omit<Produto, '_id' | 'createdAt' | 'updatedAt' | 'precoFinal' | 'custoUnitario'>) => {
    try {
      // Processar dados do formulário
      const processedData = Object.entries(produtoData).reduce((acc, [key, value]) => {
        if (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value)) {
          acc[key] = parseFloat(value)
        } else {
          acc[key] = value
        }
        return acc
      }, {} as any)

      const precoFinal = calcularPrecoFinal(processedData)
      const custoUnitario = calcularCustoUnitario(processedData)
      
      const novoProduto = await lumi.entities.produtos.create({
        ...processedData,
        precoFinal,
        custoUnitario,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      
      setProdutos(prev => [novoProduto, ...prev])
      toast.success('Produto criado com sucesso!')
      return novoProduto
    } catch (error) {
      console.error('Erro ao criar produto:', error)
      toast.error('Erro ao criar produto. Verifique os dados e tente novamente.')
      throw error
    }
  }

  const atualizarProduto = async (id: string, updates: Partial<Produto>) => {
    try {
      if (typeof id !== 'string') {
        throw new Error('ID deve ser uma string')
      }

      // Processar dados de atualização
      const processedUpdates = Object.entries(updates).reduce((acc, [key, value]) => {
        if (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value)) {
          acc[key] = parseFloat(value)
        } else {
          acc[key] = value
        }
        return acc
      }, {} as any)

      const precoFinal = calcularPrecoFinal(processedUpdates)
      const custoUnitario = calcularCustoUnitario(processedUpdates)
      
      const produtoAtualizado = await lumi.entities.produtos.update(id, {
        ...processedUpdates,
        precoFinal,
        custoUnitario,
        updatedAt: new Date().toISOString()
      })
      
      setProdutos(prev => prev.map(p => p._id === id ? produtoAtualizado : p))
      toast.success('Produto atualizado com sucesso!')
      return produtoAtualizado
    } catch (error) {
      console.error('Erro ao atualizar produto:', error)
      toast.error('Erro ao atualizar produto. Tente novamente.')
      throw error
    }
  }

  const excluirProduto = async (id: string) => {
    try {
      if (typeof id !== 'string') {
        throw new Error('ID deve ser uma string')
      }

      await lumi.entities.produtos.delete(id)
      setProdutos(prev => prev.filter(p => p._id !== id))
      toast.success('Produto excluído com sucesso!')
    } catch (error) {
      console.error('Erro ao excluir produto:', error)
      toast.error('Erro ao excluir produto. Tente novamente.')
      throw error
    }
  }

  const buscarProdutoPorId = useCallback((id: string) => {
    return produtos.find(p => p._id === id)
  }, [produtos])

  useEffect(() => {
    fetchProdutos()
  }, [fetchProdutos])

  return {
    produtos,
    loading,
    fetchProdutos,
    criarProduto,
    atualizarProduto,
    excluirProduto,
    buscarProdutoPorId,
    calcularPrecoFinal,
    calcularCustoUnitario
  }
}
