// Serviço de Dashboard
// - Soma total vendido na filial
// - Lista contas a receber pendentes
import { SaleRepository } from '../repositories/SaleRepository'

export const DashboardService = {
  async getSummary(empresaId: number, filialId: number) {
    const totalSold = await SaleRepository.sumTotalByFilial(empresaId, filialId)
    const pending = await SaleRepository.listPendingReceivables(empresaId, filialId)
    return { totalSold: Number(totalSold), pending }
  },
}
