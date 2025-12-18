// Controller de Dashboard
// - Retorna resumo da filial (total vendido e pendências)
import { Request, Response, NextFunction } from 'express'
import { DashboardService } from '../services/DashboardService'

export const DashboardController = {
  async get(req: Request, res: Response, next: NextFunction) {
    try {
      const { empresaId, filialId } = req.context!
      const summary = await DashboardService.getSummary(empresaId, filialId!)
      return res.json(summary)
    } catch (e) {
      return next(e)
    }
  },
}
