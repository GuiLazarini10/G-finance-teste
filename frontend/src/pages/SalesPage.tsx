// Página de Vendas
// - Adiciona produtos ao carrinho
// - Atualiza quantidades e calcula total
// - Finaliza venda (envia produtoId e quantidade)
// - Recarrega produtos para refletir baixa de estoque
import { useEffect, useState } from 'react'
import { api, type Product, type SaleItem, type SaleResponse } from '../api'
import { Layout } from '../components/Layout'

export function SalesPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<SaleItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    api
      .getProducts()
      .then(setProducts)
      .catch((err) => setError(err instanceof Error ? err.message : 'Erro ao carregar produtos'))
  }, [])

  function addToCart(product: Product) {
    const existing = cart.find((item) => item.produtoId === product.id)
    if (existing) {
      setCart(
        cart.map((item) =>
          item.produtoId === product.id ? { ...item, quantidade: item.quantidade + 1 } : item
        )
      )
    } else {
      setCart([
        ...cart,
        { produtoId: product.id, quantidade: 1, preco_unitario: Number(product.preco_venda) },
      ])
    }
  }

  function updateQuantity(produtoId: number, quantidade: number) {
    if (quantidade <= 0) {
      setCart(cart.filter((item) => item.produtoId !== produtoId))
    } else {
      setCart(cart.map((item) => (item.produtoId === produtoId ? { ...item, quantidade } : item)))
    }
  }

  function getProductName(produtoId: number) {
    return products.find((p) => p.id === produtoId)?.nome || `Produto ${produtoId}`
  }

  function getTotalCart() {
    return cart.reduce((sum, item) => sum + item.quantidade * item.preco_unitario, 0)
  }

  async function handleFinalize() {
    if (cart.length === 0) {
      setError('Carrinho vazio')
      return
    }
    setError(null)
    setSuccess(null)
    try {
      // Enviar apenas produtoId e quantidade
      const payload = {
        items: cart.map((item) => ({
          produtoId: item.produtoId,
          quantidade: item.quantidade,
        })),
      }
      const resp: SaleResponse = await api.createSale(payload)
      const pix = resp?.boletoPix ? ` | PIX: ${resp.boletoPix}` : ''
      setSuccess(`Venda ${resp?.id ?? ''} finalizada com sucesso${pix}`)
      setCart([])
      // Reload products to update stock
      const updated = await api.getProducts()
      setProducts(updated)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao finalizar venda'
      setError(message)
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Realizar Venda</h2>
          <p className="text-gray-600">Selecione produtos e finalize a transação</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-4 rounded-md">{error}</div>}
        {success && <div className="bg-green-50 text-green-600 p-4 rounded-md">{success}</div>}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Products */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Produtos Disponíveis</h3>
            </div>
            <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
              {products.length === 0 && (
                <div className="px-6 py-4 text-center text-gray-500">Nenhum produto disponível</div>
              )}
              {products.map((product) => (
                <div key={product.id} className="px-6 py-4 flex justify-between items-center hover:bg-gray-50">
                  <div>
                    <div className="font-medium text-gray-900">{product.nome}</div>
                    <div className="text-sm text-gray-500">
                      R$ {Number(product.preco_venda).toFixed(2)} | Estoque: {product.saldo_estoque}
                    </div>
                  </div>
                  <button
                    onClick={() => addToCart(product)}
                    disabled={product.saldo_estoque === 0}
                    className="bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Carrinho</h3>
            </div>
            <div className="p-6 space-y-4">
              {cart.length === 0 && <div className="text-gray-500 text-center py-8">Carrinho vazio</div>}
              {cart.map((item) => (
                <div key={item.produtoId} className="flex justify-between items-center">
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{getProductName(item.produtoId)}</div>
                    <div className="text-sm text-gray-500">R$ {item.preco_unitario.toFixed(2)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.produtoId, item.quantidade - 1)}
                      className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantidade}</span>
                    <button
                      onClick={() => updateQuantity(item.produtoId, item.quantidade + 1)}
                      className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      +
                    </button>
                    <div className="ml-4 font-medium text-gray-900">
                      R$ {(item.quantidade * item.preco_unitario).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}

              {cart.length > 0 && (
                <>
                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total:</span>
                      <span>R$ {getTotalCart().toFixed(2)}</span>
                    </div>
                  </div>
                  <button
                    onClick={handleFinalize}
                    className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 font-semibold"
                  >
                    Finalizar Venda
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
