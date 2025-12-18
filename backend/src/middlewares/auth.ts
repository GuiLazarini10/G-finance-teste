// Middleware de autenticação simples
// - Lê o header Authorization: Bearer <token>
// - Valida o JWT
// - Coloca `userId` e `empresaId` em `req.context` para uso nas rotas protegidas
import { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'
import { ApiError } from './errorHandler'

type TokenPayload = {
  userId: number
  empresaId: number
  iat: number
  exp: number
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  // Verifica se há token no formato correto
  const auth = req.headers['authorization']
  if (!auth || !auth.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Token ausente'))
  }
  const token = auth.substring(7)
  try {
    // Se o token for válido, preenche o contexto da requisição
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload
    req.context = { userId: decoded.userId, empresaId: decoded.empresaId }
    return next()
  } catch {
    // Token inválido ou expirado
    return next(new ApiError(401, 'Token inválido'))
  }
}
