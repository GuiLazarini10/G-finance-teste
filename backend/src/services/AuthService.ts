// Serviço de autenticação
// - Busca usuário pelo email
// - Confere a senha
// - Gera token JWT com `userId` e `empresaId`
import { UserRepository } from '../repositories/UserRepository'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'
import { ApiError } from '../middlewares/errorHandler'

export const AuthService = {
  async login(email: string, password: string) {
    // Tenta localizar o usuário
    const user = await UserRepository.findByEmail(email)
    if (!user) throw new ApiError(401, 'Credenciais inválidas')

    // Compara a senha informada com o hash salvo
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) throw new ApiError(401, 'Credenciais inválidas')

    // Gera o token com validade de 8 horas
    const token = jwt.sign({ userId: user.id, empresaId: user.empresaId }, env.jwtSecret, { expiresIn: '8h' })
    return { token, user: { id: user.id, nome: user.nome, email: user.email, empresaId: user.empresaId } }
  },
}
