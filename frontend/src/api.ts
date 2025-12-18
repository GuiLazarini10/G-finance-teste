// Cliente HTTP da aplicação (Front)
// - Centraliza chamadas à API com fetch
// - Adiciona automaticamente headers de autenticação e filial
// - Trata respostas 204 (sem conteúdo) e erros simples
const BASE_URL = import.meta.env.VITE_API_BASE_URL as string

export type LoginResponse = {
  token: string
  user: { id: number; nome: string; email: string; empresaId: number }
}

export type Branch = { id: number; nome: string; empresaId: number }

export type Product = {
  id: number
  nome: string
  // Prisma Decimal chega como string no JSON
  preco_custo: number | string
  preco_venda: number | string
  saldo_estoque: number
  empresaId: number
  filialId: number
}

// Alinha com o payload real do backend
export type DashboardData = {
  totalSold: number
  pending: Array<{
    id: number
    vendaId: number
    valor: number
    status: string
    createdAt: string
    empresaId: number
    filialId: number
  }>
}

export type SaleItem = {
  produtoId: number
  quantidade: number
  preco_unitario: number
}

export type SaleItemPayload = {
  produtoId: number
  quantidade: number
}

export type SalePayload = {
  items: SaleItemPayload[]
}

// Resposta de venda inclui código do mock ASAAS
export type SaleResponse = {
  id: number
  boletoPix?: string
}

class ApiClient {
  // Monta headers opcionais: Authorization e x-filial-id
  private getHeaders(includeAuth = false, includeBranch = false): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }
    
    if (includeAuth) {
      const token = localStorage.getItem('token')
      if (token) headers['Authorization'] = `Bearer ${token}`
    }
    
    if (includeBranch) {
      const branchId = localStorage.getItem('branchId')
      if (branchId) headers['x-filial-id'] = branchId
    }
    
    return headers
  }

  async request<T>(
    path: string,
    options: RequestInit & { auth?: boolean; branch?: boolean } = {}
  ): Promise<T> {
    const { auth = false, branch = false, ...fetchOptions } = options
    
    const res = await fetch(`${BASE_URL}${path}`, {
      ...fetchOptions,
      headers: {
        ...this.getHeaders(auth, branch),
        ...fetchOptions.headers,
      },
    })
    
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `HTTP ${res.status}`)
    }

    // Handle 204 No Content
    if (res.status === 204) {
      return undefined as T
    }
    
    return res.json()
  }

  // Auth
  async login(email: string, password: string): Promise<LoginResponse> {
    return this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  }

  // Branches
  async getBranches(): Promise<Branch[]> {
    return this.request<Branch[]>('/branches', { auth: true })
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return this.request<Product[]>('/products', { auth: true, branch: true })
  }

  async createProduct(data: Omit<Product, 'id' | 'empresaId' | 'filialId'>): Promise<Product> {
    return this.request<Product>('/products', {
      method: 'POST',
      auth: true,
      branch: true,
      body: JSON.stringify(data),
    })
  }

  async updateProduct(id: number, data: Partial<Product>): Promise<Product> {
    return this.request<Product>(`/products/${id}`, {
      method: 'PUT',
      auth: true,
      branch: true,
      body: JSON.stringify(data),
    })
  }

  async deleteProduct(id: number): Promise<void> {
    return this.request<void>(`/products/${id}`, {
      method: 'DELETE',
      auth: true,
      branch: true,
    })
  }

  // Sales
  async createSale(payload: SalePayload): Promise<SaleResponse> {
    return this.request<SaleResponse>('/sales', {
      method: 'POST',
      auth: true,
      branch: true,
      body: JSON.stringify(payload),
    })
  }

  // Dashboard
  async getDashboard(): Promise<DashboardData> {
    return this.request<DashboardData>('/dashboard', { auth: true, branch: true })
  }
}

export const api = new ApiClient()
