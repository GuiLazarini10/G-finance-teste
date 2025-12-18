import { ApiError } from '../src/middlewares/errorHandler'
import { ProductService } from '../src/services/ProductService'
import { ProductRepository } from '../src/repositories/ProductRepository'
import { Prisma } from '@prisma/client'

jest.mock('../src/repositories/ProductRepository')

const mockedRepo = jest.mocked(ProductRepository, { shallow: true })

describe('ProductService.remove', () => {
  const empresaId = 1
  const filialId = 2

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('lança 404 quando produto não existe na filial', async () => {
    mockedRepo.findById.mockResolvedValueOnce(null as any)

    await expect(ProductService.remove(empresaId, filialId, 10)).rejects.toBeInstanceOf(ApiError)
    expect(mockedRepo.delete).not.toHaveBeenCalled()
  })

  it('remove produto existente na filial', async () => {
    mockedRepo.findById.mockResolvedValueOnce({ id: 10 } as any)
    mockedRepo.delete.mockResolvedValueOnce(undefined as any)

    await ProductService.remove(empresaId, filialId, 10)

    expect(mockedRepo.findById).toHaveBeenCalledWith(empresaId, filialId, 10)
    expect(mockedRepo.delete).toHaveBeenCalledWith(empresaId, filialId, 10)
  })
})

describe('ProductService.create', () => {
  it('converte números para Prisma.Decimal antes de salvar', async () => {
    mockedRepo.create.mockResolvedValueOnce({ id: 1 } as any)

    await ProductService.create(1, 2, {
      nome: 'Teste',
      preco_custo: 10,
      preco_venda: 20,
      saldo_estoque: 5,
    })

    const payload = mockedRepo.create.mock.calls[0][2] as any
    expect(payload.preco_custo).toBeInstanceOf(Prisma.Decimal)
    expect(payload.preco_venda).toBeInstanceOf(Prisma.Decimal)
  })
})
