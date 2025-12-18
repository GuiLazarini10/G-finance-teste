import { Prisma } from '@prisma/client'
import { prisma } from '../config/prisma'

export const CompanyRepository = {
  async findById(id: number) {
    return prisma.empresa.findUnique({ where: { id } })
  },
}
