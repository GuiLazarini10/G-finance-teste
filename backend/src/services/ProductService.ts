// Serviço de Produtos
// - Lista, cria, atualiza e remove produtos da filial
// - Garante escopo por empresa/filial
// - Converte números para Prisma.Decimal ao salvar
import { Prisma } from '@prisma/client'
import { ProductRepository } from '../repositories/ProductRepository'
import { ApiError } from '../middlewares/errorHandler'

export const ProductService = {
  async list(empresaId: number, filialId: number) {
    return ProductRepository.list(empresaId, filialId)
  },
  async create(empresaId: number, filialId: number, data: { nome: string; preco_custo: number; preco_venda: number; saldo_estoque?: number }) {
    // Converte preços para Decimal para o Prisma
    const payload = {
      nome: data.nome,
      preco_custo: new Prisma.Decimal(data.preco_custo),
      preco_venda: new Prisma.Decimal(data.preco_venda),
      saldo_estoque: data.saldo_estoque ?? 0,
    }
    return ProductRepository.create(empresaId, filialId, payload as any)
  },
  async update(empresaId: number, filialId: number, id: number, data: Partial<{ nome: string; preco_custo: number; preco_venda: number; saldo_estoque: number }>) {
    // Só atualiza se o produto existir na filial
    const existing = await ProductRepository.findById(empresaId, filialId, id)
    if (!existing) throw new ApiError(404, 'Produto não encontrado na filial')
    const payload: any = {}
    if (data.nome !== undefined) payload.nome = data.nome
    if (data.preco_custo !== undefined) payload.preco_custo = new Prisma.Decimal(data.preco_custo)
    if (data.preco_venda !== undefined) payload.preco_venda = new Prisma.Decimal(data.preco_venda)
    if (data.saldo_estoque !== undefined) payload.saldo_estoque = data.saldo_estoque
    return ProductRepository.update(empresaId, filialId, id, payload)
  },
  async remove(empresaId: number, filialId: number, id: number) {
    // Só remove se existir na filial
    const existing = await ProductRepository.findById(empresaId, filialId, id)
    if (!existing) throw new ApiError(404, 'Produto não encontrado na filial')
    await ProductRepository.delete(empresaId, filialId, id)
  },
}
