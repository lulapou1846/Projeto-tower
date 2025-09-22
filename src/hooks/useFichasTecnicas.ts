
import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

export interface FichaTecnica {
  _id: string
  produtoId: string
  custoProdução: number
  custoOperacional: number
  custoMateriasPrimas: number
  despesas: number
  margemLucro: number
  faturamento: number
  percentualCustoProdução: number
  percentualCustoOperacional: number
  percentualCustoMateriasPrimas: number
  percentualDespesas: number
  status: string
  observacoes?: string
  createdAt: string
  updatedAt: string
}

export const useFichasTecnicas = () => {
  const [fichasTecnicas, setFichasTecnicas] = useState<FichaTecnica[]>([])
  const [loading, setLoading] = useState(false)

  const calcularPercentuais = useCallback((ficha: Partial<FichaTecnica>) => {
    const total = (ficha.custoProdução || 0) + 
                  (ficha.custoOperacional || 0) + 
                  (ficha.custoMateriasPrimas || 0) + 
                  (ficha.despesas || 0)
    
    if (total === 0) {
      return {
        percentualCustoProdução: 0,
        percentualCustoOperacional: 0,
        percentualCustoMateriasPrimas: 0,
        percentualDespesas: 0
      }
    }

    return {
      percentualCustoProdução: Number(((ficha.custoProdução || 0) / total * 100).toFixed(1)),
      percentualCustoOperacional: Number(((ficha.custoOperacional || 0) / total * 100).toFixed(1)),
      percentualCustoMateriasPrimas: Number(((ficha.custoMateriasPrimas || 0) / total * 100).toFixed(1)),
      percentualDespesas: Number(((ficha.despesas || 0) / total * 100).toFixed(1))
    }
  }, [])

  const calcularFaturamento = useCallback((ficha: Partial<FichaTecnica>) => {
    const custoTotal = (ficha.custoProdução || 0) + 
                      (ficha.custoOperacional || 0) + 
                      (ficha.custoMateriasPrimas || 0) + 
                      (ficha.despesas || 0)
    
    const margemDecimal = (ficha.margemLucro || 0) / 100
    return Number((custoTotal * (1 + margemDecimal)).toFixed(2))
  }, [])

  const fetchFichasTecnicas = useCallback(async () => {
    setLoading(true)
    try {
      const response = await lumi.entities.fichas_tecnicas.list({
        sort: { createdAt: -1 }
      })
      setFichasTecnicas(response.list || [])
    } catch (error) {
      console.error('Erro ao buscar fichas técnicas:', error)
      toast.error('Erro ao carregar fichas técnicas')
    } finally {
      setLoading(false)
    }
  }, [])

  const criarFichaTecnica = async (fichaData: Omit<FichaTecnica, '_id' | 'createdAt' | 'updatedAt' | 'percentualCustoProdução' | 'percentualCustoOperacional' | 'percentualCustoMateriasPrimas' | 'percentualDespesas' | 'faturamento'>) => {
    try {
      // Processar dados numéricos
      const processedData = Object.entries(fichaData).reduce((acc, [key, value]) => {
        if (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value)) {
          acc[key] = parseFloat(value)
        } else {
          acc[key] = value
        }
        return acc
      }, {} as any)

      const percentuais = calcularPercentuais(processedData)
      const faturamento = calcularFaturamento(processedData)
      
      const novaFicha = await lumi.entities.fichas_tecnicas.create({
        ...processedData,
        ...percentuais,
        faturamento,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      
      setFichasTecnicas(prev => [novaFicha, ...prev])
      toast.success('Ficha técnica criada com sucesso!')
      return novaFicha
    } catch (error) {
      console.error('Erro ao criar ficha técnica:', error)
      toast.error('Erro ao criar ficha técnica')
      throw error
    }
  }

  const atualizarFichaTecnica = async (id: string, updates: Partial<FichaTecnica>) => {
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

      const percentuais = calcularPercentuais(processedUpdates)
      const faturamento = calcularFaturamento(processedUpdates)
      
      const fichaAtualizada = await lumi.entities.fichas_tecnicas.update(id, {
        ...processedUpdates,
        ...percentuais,
        faturamento,
        updatedAt: new Date().toISOString()
      })
      
      setFichasTecnicas(prev => prev.map(f => f._id === id ? fichaAtualizada : f))
      toast.success('Ficha técnica atualizada com sucesso!')
      return fichaAtualizada
    } catch (error) {
      console.error('Erro ao atualizar ficha técnica:', error)
      toast.error('Erro ao atualizar ficha técnica')
      throw error
    }
  }

  const excluirFichaTecnica = async (id: string) => {
    try {
      if (typeof id !== 'string') {
        throw new Error('ID deve ser uma string')
      }

      await lumi.entities.fichas_tecnicas.delete(id)
      setFichasTecnicas(prev => prev.filter(f => f._id !== id))
      toast.success('Ficha técnica excluída com sucesso!')
    } catch (error) {
      console.error('Erro ao excluir ficha técnica:', error)
      toast.error('Erro ao excluir ficha técnica')
      throw error
    }
  }

  const buscarFichaPorProduto = useCallback((produtoId: string) => {
    return fichasTecnicas.find(f => f.produtoId === produtoId)
  }, [fichasTecnicas])

  const criarFichaPorProduto = async (produto: any) => {
    try {
      const fichaExistente = buscarFichaPorProduto(produto._id)
      if (fichaExistente) {
        toast.error('Já existe uma ficha técnica para este produto')
        return fichaExistente
      }

      const novaFicha = await criarFichaTecnica({
        produtoId: produto._id,
        custoProdução: produto.custoProdução,
        custoOperacional: produto.custoOperacional,
        custoMateriasPrimas: produto.custoMateriasPrimas,
        despesas: produto.despesas,
        margemLucro: produto.margemLucro,
        status: 'ativo',
        observacoes: `Ficha técnica gerada automaticamente para ${produto.descricao}`
      })

      return novaFicha
    } catch (error) {
      console.error('Erro ao criar ficha por produto:', error)
      throw error
    }
  }

  useEffect(() => {
    fetchFichasTecnicas()
  }, [fetchFichasTecnicas])

  return {
    fichasTecnicas,
    loading,
    fetchFichasTecnicas,
    criarFichaTecnica,
    atualizarFichaTecnica,
    excluirFichaTecnica,
    buscarFichaPorProduto,
    criarFichaPorProduto,
    calcularPercentuais,
    calcularFaturamento
  }
}
