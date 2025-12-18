// Página de Produtos
// - Lista produtos da filial
// - Formulário para criar/editar
// - Exclusão com confirmação e recarga para sincronizar
import { useEffect, useState } from 'react'
import { api, type Product } from '../api'
import { Layout } from '../components/Layout'

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [nome, setNome] = useState('')
  const [precoCusto, setPrecoCusto] = useState('')
  const [precoVenda, setPrecoVenda] = useState('')
  const [saldoEstoque, setSaldoEstoque] = useState('')

  useEffect(() => {
    let active = true
    api
      .getProducts()
      .then((data) => {
        if (!active) return
        setProducts(data)
      })
      .catch((err: unknown) => {
        if (!active) return
        const message = err instanceof Error ? err.message : 'Erro ao carregar produtos'
        setError(message)
      })
    return () => {
      active = false
    }
  }, [])

  function resetForm() {
    setNome('')
    setPrecoCusto('')
    setPrecoVenda('')
    setSaldoEstoque('')
    setEditingId(null)
    setShowForm(false)
  }

  function handleEdit(product: Product) {
    setNome(product.nome)
    setPrecoCusto(String(product.preco_custo))
    setPrecoVenda(String(product.preco_venda))
    setSaldoEstoque(String(product.saldo_estoque))
    setEditingId(product.id)
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const payload = {
        nome,
        preco_custo: parseFloat(precoCusto),
        preco_venda: parseFloat(precoVenda),
        saldo_estoque: parseInt(saldoEstoque, 10),
      }
      if (editingId) {
        await api.updateProduct(editingId, payload)
      } else {
        await api.createProduct(payload)
      }
      await api.getProducts().then(setProducts)
      resetForm()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao salvar produto'
      setError(message)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Confirma exclusão?')) return
    setError(null)
    try {
      await api.deleteProduct(id)
      setProducts((prev) => prev.filter((p) => p.id !== id))
      // Recarrega para garantir sincronização
      const updated = await api.getProducts()
      setProducts(updated)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao excluir produto'
      setError(message)
      // Recarrega lista mesmo com erro para sincronizar
      try {
        const updated = await api.getProducts()
        setProducts(updated)
      } catch {
        // ignora erro secundário
      }
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Produtos</h2>
            <p className="text-gray-600">Gerencie o estoque</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            {showForm ? 'Cancelar' : 'Novo Produto'}
          </button>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-4 rounded-md">{error}</div>}

        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">{editingId ? 'Editar' : 'Criar'} Produto</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço Custo</label>
                  <input
                    type="number"
                    step="0.01"
                    value={precoCusto}
                    onChange={(e) => setPrecoCusto(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço Venda</label>
                  <input
                    type="number"
                    step="0.01"
                    value={precoVenda}
                    onChange={(e) => setPrecoVenda(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estoque</label>
                  <input
                    type="number"
                    value={saldoEstoque}
                    onChange={(e) => setSaldoEstoque(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Custo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Venda</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estoque</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                    Nenhum produto cadastrado
                  </td>
                </tr>
              )}
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {product.nome}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    R$ {Number(product.preco_custo).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    R$ {Number(product.preco_venda).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.saldo_estoque}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
