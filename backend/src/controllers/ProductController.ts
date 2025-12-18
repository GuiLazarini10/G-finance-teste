// Controller de Produtos
// - Expõe endpoints HTTP: listar, criar, atualizar, remover
// - Usa `req.context` (empresa + filial) para escopo
import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { ProductService } from '../services/ProductService'

export const ProductController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { empresaId, filialId } = req.context!
      const data = await ProductService.list(empresaId, filialId!)
      return res.json(data)
    } catch (e) {
      return next(e)
    }
  },
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { empresaId, filialId } = req.context!
      // Valida payload de criação
      const body = z.object({
        nome: z.string().min(1),
        preco_custo: z.number().positive(),
        preco_venda: z.number().positive(),
        saldo_estoque: z.number().int().nonnegative().optional(),
      }).parse(req.body)
      const created = await ProductService.create(empresaId, filialId!, body)
      return res.status(201).json(created)
    } catch (e) {
      return next(e)
    }
  },
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { empresaId, filialId } = req.context!
      const id = parseInt(req.params.id, 10)
      // Valida payload de atualização (todos os campos opcionais)
      const body = z.object({
        nome: z.string().min(1).optional(),
        preco_custo: z.number().positive().optional(),
        preco_venda: z.number().positive().optional(),
        saldo_estoque: z.number().int().nonnegative().optional(),
      }).parse(req.body)
      const updated = await ProductService.update(empresaId, filialId!, id, body)
      return res.json(updated)
    } catch (e) {
      return next(e)
    }
  },
  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const { empresaId, filialId } = req.context!
      const id = parseInt(req.params.id, 10)
      await ProductService.remove(empresaId, filialId!, id)
      return res.status(204).send()
    } catch (e) {
      return next(e)
    }
  },
}
