// Controller de Autenticação
// - Recebe email e senha
// - Chama o serviço e retorna token + dados do usuário
import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { AuthService } from '../services/AuthService'

export const AuthController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      // Valida o corpo da requisição
      const body = z.object({ email: z.string().email(), password: z.string().min(3) }).parse(req.body)
      const result = await AuthService.login(body.email, body.password)
      return res.json(result)
    } catch (e) {
      return next(e)
    }
  },
}
