import 'express'

declare global {
  namespace Express {
    interface Request {
      context?: {
        userId: number
        empresaId: number
        filialId?: number
      }
    }
  }
}

export {}
