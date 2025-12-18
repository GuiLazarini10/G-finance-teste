import { Request, Response, NextFunction } from 'express'
import { BranchRepository } from '../repositories/BranchRepository'

export const BranchController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { empresaId } = req.context!
      const filiais = await BranchRepository.listByEmpresa(empresaId)
      return res.json(filiais)
    } catch (e) {
      return next(e)
    }
  },
}
