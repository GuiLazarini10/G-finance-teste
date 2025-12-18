// Página de Dashboard
// - Busca resumo da API (totalSold, pending)
// - Mostra cartões e tabela de títulos pendentes
// - Formata valores em BRL
import { useEffect, useState, useMemo } from 'react'
import { api, type DashboardData } from '../api'
import { Layout } from '../components/Layout'

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .getDashboard()
      .then((res) => {
        console.log('DashboardPage: resposta recebida', res)
        setData(res)
      })
      .catch((err) => setError(err.message))
  }, [])

  // Dados já vêm alinhados com o backend (totalSold, pending)
  const totalVendido = Number(data?.totalSold ?? 0)
  const contasPendentes = data?.pending ?? []

  const currency = useMemo(
    () => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }),
    []
  )

  if (error) {
    return (
      <Layout>
        <div className="text-red-600">Erro: {error}</div>
      </Layout>
    )
  }

  if (!data) {
    return (
      <Layout>
        <div className="text-gray-500">Carregando...</div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600">Resumo rápido das vendas e dos títulos pendentes</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-500">Total Vendido</p>
            <p className="text-3xl font-bold text-green-600 mt-1">
              {currency.format(totalVendido)}
            </p>
            <p className="text-xs text-gray-500 mt-2">Atualizado em tempo real</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-500">Contas Pendentes</p>
            <p className="text-3xl font-bold text-orange-600 mt-1">{contasPendentes.length}</p>
            <p className="text-xs text-gray-500 mt-2">Títulos aguardando recebimento</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Títulos Pendentes</h3>
              <p className="text-sm text-gray-500">Acompanhe o fluxo de recebimentos</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Venda</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Valor</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Data</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contasPendentes.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                      Nenhuma conta pendente
                    </td>
                  </tr>
                )}
                {contasPendentes.map((conta) => (
                  <tr key={conta.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{conta.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{conta.vendaId}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {currency.format(Number(conta.valor ?? 0))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-orange-50 text-orange-700 border border-orange-100">
                        {conta.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(conta.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  )
}
