import { prisma } from '../config/prisma'

export const BranchRepository = {
  async listByEmpresa(empresaId: number) {
    return prisma.filial.findMany({ where: { empresaId }, orderBy: { id: 'asc' } })
  },
}
