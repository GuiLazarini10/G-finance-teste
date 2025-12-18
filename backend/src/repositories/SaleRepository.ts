// Repositório de Vendas (transações)
// - Cria venda, itens e conta a receber dentro de uma transação
// - Faz baixa de estoque dos produtos
// - Fornece agregações e listagens para o Dashboard
import { Prisma, StatusConta } from '@prisma/client'
import { prisma } from '../config/prisma'

export const SaleRepository = {
  async createSaleWithItemsAndReceivable(params: {
    empresaId: number
    filialId: number
    items: Array<{ produtoId: number; quantidade: number; preco_unitario: Prisma.Decimal; total: Prisma.Decimal }>
    total: Prisma.Decimal
  }) {
    const { empresaId, filialId, items, total } = params
    return prisma.$transaction(async (tx) => {
      // Cria a venda principal
      const venda = await tx.venda.create({ data: { empresaId, filialId, total } })

      // Cria todos os itens da venda
      await tx.itemVenda.createMany({
        data: items.map((i) => ({ ...i, vendaId: venda.id, empresaId, filialId })),
      })

      // Baixa o estoque dos produtos envolvidos
      for (const item of items) {
        await tx.produto.update({
          where: { id: item.produtoId },
          data: { saldo_estoque: { decrement: Number(item.quantidade) } },
        })
      }

      // Cria o título (conta a receber) pendente
      await tx.contaReceber.create({
        data: { empresaId, filialId, vendaId: venda.id, valor: total, status: StatusConta.PENDENTE },
      })

      return venda
    })
  },
  async sumTotalByFilial(empresaId: number, filialId: number) {
    const agg = await prisma.venda.aggregate({
      where: { empresaId, filialId },
      _sum: { total: true },
    })
    return agg._sum.total || new Prisma.Decimal(0)
  },
  async listPendingReceivables(empresaId: number, filialId: number) {
    return prisma.contaReceber.findMany({ where: { empresaId, filialId, status: 'PENDENTE' }, orderBy: { id: 'asc' } })
  },
}
