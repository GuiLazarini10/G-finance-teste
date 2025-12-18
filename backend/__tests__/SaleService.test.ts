import { Prisma } from '@prisma/client'
import { SaleService } from '../src/services/SaleService'
import { ProductRepository } from '../src/repositories/ProductRepository'
import { SaleRepository } from '../src/repositories/SaleRepository'
import { ApiError } from '../src/middlewares/errorHandler'
import { gerarBoletoAsaasMock } from '../src/integrations/asaasMock'

jest.mock('../src/repositories/ProductRepository')
jest.mock('../src/repositories/SaleRepository')
jest.mock('../src/integrations/asaasMock')

const mockedProductRepo = jest.mocked(ProductRepository, { shallow: true })
const mockedSaleRepo = jest.mocked(SaleRepository, { shallow: true })
const mockedAsaas = jest.mocked(gerarBoletoAsaasMock)

describe('SaleService.finalizeSale', () => {
  const empresaId = 1
  const filialId = 2

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('falha se item não existe na filial', async () => {
    mockedProductRepo.findById.mockResolvedValueOnce(null as any)

    await expect(
      SaleService.finalizeSale(empresaId, filialId, [{ produtoId: 5, quantidade: 1 }])
    ).rejects.toBeInstanceOf(ApiError)
  })

  it('falha se estoque insuficiente', async () => {
    mockedProductRepo.findById.mockResolvedValueOnce({ id: 1, saldo_estoque: 0, preco_venda: 10 } as any)

    await expect(
      SaleService.finalizeSale(empresaId, filialId, [{ produtoId: 1, quantidade: 2 }])
    ).rejects.toBeInstanceOf(ApiError)
  })

  it('cria venda, baixa estoque e gera conta a receber', async () => {
    mockedProductRepo.findById.mockResolvedValue({
      id: 1,
      saldo_estoque: 10,
      preco_venda: new Prisma.Decimal(8),
      nome: 'Produto',
    } as any)

    mockedSaleRepo.createSaleWithItemsAndReceivable.mockResolvedValueOnce({ id: 99 } as any)
    mockedAsaas.mockResolvedValueOnce('ASAAS-PIX-99-24.00')

    const venda = await SaleService.finalizeSale(empresaId, filialId, [{ produtoId: 1, quantidade: 3 }])

    expect(venda).toEqual({ id: 99, boletoPix: 'ASAAS-PIX-99-24.00' })
    expect(mockedSaleRepo.createSaleWithItemsAndReceivable).toHaveBeenCalled()
    // Garante que o total enviado considera preco_venda * quantidade
    const args = mockedSaleRepo.createSaleWithItemsAndReceivable.mock.calls[0][0]
    expect(args.total.toString()).toBe('24')
    expect(args.items[0].quantidade).toBe(3)
    expect(mockedAsaas).toHaveBeenCalledWith(99, 24)
  })
})
