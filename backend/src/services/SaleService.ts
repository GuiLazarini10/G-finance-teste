// Serviço de Vendas
// - Valida itens (existência e estoque)
// - Calcula totais
// - Cria venda, itens e título (conta a receber)
// - Baixa estoque
// - Chama integração mock do ASAAS
import { Prisma } from '@prisma/client'
import { ProductRepository } from '../repositories/ProductRepository'
import { SaleRepository } from '../repositories/SaleRepository'
import { ApiError } from '../middlewares/errorHandler'
import { gerarBoletoAsaasMock } from '../integrations/asaasMock'

type SaleItemInput = { produtoId: number; quantidade: number }

export const SaleService = {
  async finalizeSale(empresaId: number, filialId: number, items: SaleItemInput[]) {
    // Precisa ter ao menos 1 item
    if (!items || items.length === 0) throw new ApiError(400, 'Venda sem itens')

    const enriched: Array<{ produtoId: number; quantidade: number; preco_unitario: Prisma.Decimal; total: Prisma.Decimal }> = []
    for (const it of items) {
      // Busca produto na filial e confere estoque
      const prod = await ProductRepository.findById(empresaId, filialId, it.produtoId)
      if (!prod) throw new ApiError(404, `Produto ${it.produtoId} não encontrado na filial`)
      if (prod.saldo_estoque < it.quantidade) throw new ApiError(400, `Estoque insuficiente para produto ${prod.nome}`)
      // Calcula total do item
      const preco_unitario = new Prisma.Decimal(prod.preco_venda)
      const total = preco_unitario.mul(it.quantidade)
      enriched.push({ produtoId: it.produtoId, quantidade: it.quantidade, preco_unitario, total })
    }

    // Soma total da venda
    const total = enriched.reduce((acc, i) => acc.add(i.total), new Prisma.Decimal(0))
    // Cria venda + itens + título e baixa estoque via repositório
    const venda = await SaleRepository.createSaleWithItemsAndReceivable({ empresaId, filialId, items: enriched, total })

    // Simula geração de boleto/PIX no ASAAS e retorna o código mock
    const boletoPix = await gerarBoletoAsaasMock(venda.id, Number(total))
    return { ...venda, boletoPix }
  },
}
