// Controller de Vendas
// - Recebe itens (produtoId, quantidade)
// - Chama serviço para finalizar a venda e retorna 201
import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { SaleService } from '../services/SaleService'

export const SaleController = {
  async finalize(req: Request, res: Response, next: NextFunction) {
    try {
      const { empresaId, filialId } = req.context!
      // Valida que existe ao menos 1 item na venda
      const body = z.object({
        items: z.array(z.object({ produtoId: z.number().int().positive(), quantidade: z.number().int().positive() })).min(1),
      }).parse(req.body)
      const venda = await SaleService.finalizeSale(empresaId, filialId!, body.items)
      // Inclui boletoPix do mock ASAAS no retorno para o frontend exibir
      return res.status(201).json(venda)
    } catch (e) {
      return next(e)
    }
  },
}
