// Middleware de tratamento de erros
// - Centraliza respostas de erro com `status` e `message`
// - Em desenvolvimento, imprime o erro no console
import { NextFunction, Request, Response } from 'express'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  const status = err?.status || 500
  const message = err?.message || 'Internal Server Error'
  if (process.env.NODE_ENV !== 'production') {
    console.error(err)
  }
  return res.status(status).json({ error: message })
}
