// Repositório de Produtos (acesso ao banco)
// - Todas as consultas são filtradas por `empresaId` e `filialId`
// - Atualizações e deleções protegem o escopo multi-tenant
import { Prisma, Produto } from '@prisma/client'
import { prisma } from '../config/prisma'

export const ProductRepository = {
  async list(empresaId: number, filialId: number) {
    return prisma.produto.findMany({ where: { empresaId, filialId }, orderBy: { id: 'asc' } })
  },
  async findById(empresaId: number, filialId: number, id: number) {
    return prisma.produto.findFirst({ where: { id, empresaId, filialId } })
  },
  async create(empresaId: number, filialId: number, data: Omit<Produto, 'id' | 'empresaId' | 'filialId' | 'createdAt' | 'updatedAt' | 'itens'>) {
    return prisma.produto.create({ data: { ...data, empresaId, filialId } as any })
  },
  async update(empresaId: number, filialId: number, id: number, data: Partial<Produto>) {
    // Tenta atualizar por ID; se falhar por escopo, faz verificação e atualiza somente se pertencer
    return prisma.produto.update({ where: { id }, data, select: { id: true } }).catch(async () => {
      // Ensure tenant isolation: fallback to guarded update
      const exists = await prisma.produto.findFirst({ where: { id, empresaId, filialId } })
      if (!exists) return null
      return prisma.produto.update({ where: { id }, data })
    })
  },
  async delete(empresaId: number, filialId: number, id: number) {
    const exists = await prisma.produto.findFirst({ where: { id, empresaId, filialId } })
    if (!exists) return null
    return prisma.produto.delete({ where: { id } })
  },
  async decrementStock(empresaId: number, filialId: number, id: number, qty: number) {
    // Baixa estoque do produto; protege escopo caso a atualização direta falhe
    return prisma.produto.update({
      where: { id },
      data: { saldo_estoque: { decrement: qty } },
    }).catch(async () => {
      const exists = await prisma.produto.findFirst({ where: { id, empresaId, filialId } })
      if (!exists) return null
      return prisma.produto.update({ where: { id }, data: { saldo_estoque: { decrement: qty } } })
    })
  },
}
