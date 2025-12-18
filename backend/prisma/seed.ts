import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10)
  const testerHash = await bcrypt.hash('tester123', 10)

  const empresa = await prisma.empresa.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nome: 'Empresa Demo',
      usuarios: {
        create: [{ nome: 'Admin', email: 'admin@gfinance.com', passwordHash }]
      },
      filiais: {
        create: [{ nome: 'Matriz' }, { nome: 'Filial Centro' }]
      }
    }
  })

  // Usuário extra para testes (seed idempotente via upsert por email)
  await prisma.usuario.upsert({
    where: { email: 'tester@gfinance.com' },
    update: {},
    create: { nome: 'Tester', email: 'tester@gfinance.com', passwordHash: testerHash, empresaId: empresa.id }
  })

  const filiais = await prisma.filial.findMany({ where: { empresaId: empresa.id } })
  const filialId = filiais[0]?.id
  if (filialId) {
    await prisma.produto.createMany({
      data: [
        {
          nome: 'Produto A',
          preco_custo: 10,
          preco_venda: 20,
          saldo_estoque: 100,
          empresaId: empresa.id,
          filialId
        },
        {
          nome: 'Produto B',
          preco_custo: 5,
          preco_venda: 8,
          saldo_estoque: 50,
          empresaId: empresa.id,
          filialId
        }
      ]
    })
  }

  console.log('Seed concluído.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
