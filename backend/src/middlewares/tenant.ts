// Middleware de tenant (empresa + filial)
// - Garante que a requisição tem `empresaId` (via auth) e `x-filial-id`
// - Confere se a filial pertence à empresa do usuário
// - Coloca `filialId` em `req.context` para escopar as operações
import { NextFunction, Request, Response } from 'express'
import { prisma } from '../config/prisma'
import { ApiError } from './errorHandler'

// Multi-tenant guard: requires x-filial-id and ensures filial belongs to empresa
export async function tenantMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    // `empresaId` vem do authMiddleware
    const empresaId = req.context?.empresaId
    if (!empresaId) return next(new ApiError(401, 'Empresa não encontrada no contexto'))

    // Lê a filial do header x-filial-id
    const filialHeader = req.headers['x-filial-id']
    const filialId = filialHeader ? parseInt(Array.isArray(filialHeader) ? filialHeader[0] : filialHeader, 10) : undefined
    if (!filialId) return next(new ApiError(400, 'Header x-filial-id é obrigatório'))

    // Confere se a filial realmente pertence à empresa do usuário
    const filial = await prisma.filial.findFirst({ where: { id: filialId, empresaId } })
    if (!filial) return next(new ApiError(403, 'Filial não pertence à empresa do usuário'))

    // Salva `filialId` no contexto para uso posterior
    req.context = { ...(req.context || { userId: 0, empresaId }), filialId }
    return next()
  } catch (e) {
    return next(e)
  }
}
