import { prisma } from '../config/prisma'

export const UserRepository = {
  async findByEmail(email: string) {
    return prisma.usuario.findUnique({ where: { email } })
  },
  async getById(id: number) {
    return prisma.usuario.findUnique({ where: { id } })
  },
}
