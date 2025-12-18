// Contexto de Autenticação
// - Guarda token e dados do usuário
// - Lista filiais disponíveis após login
// - Permite selecionar filial (salva em localStorage)
// - Oferece helpers: login, logout e flags (isAuthenticated, hasBranch)
import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { api, type LoginResponse, type Branch } from './api'

type AuthContextType = {
  token: string | null
  user: LoginResponse['user'] | null
  branchId: number | null
  branches: Branch[]
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  selectBranch: (id: number) => void
  isAuthenticated: boolean
  hasBranch: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [user, setUser] = useState<LoginResponse['user'] | null>(() => {
    const storedUser = localStorage.getItem('user')
    return storedUser ? (JSON.parse(storedUser) as LoginResponse['user']) : null
  })
  const [branchId, setBranchId] = useState<number | null>(() => {
    const storedBranch = localStorage.getItem('branchId')
    return storedBranch ? parseInt(storedBranch, 10) : null
  })
  const [branches, setBranches] = useState<Branch[]>([])

  useEffect(() => {
    if (!token) return
    api.getBranches().then(setBranches).catch(console.error)
  }, [token])

  async function login(email: string, password: string) {
    const res = await api.login(email, password)
    setToken(res.token)
    setUser(res.user)
    localStorage.setItem('token', res.token)
    localStorage.setItem('user', JSON.stringify(res.user))
  }

  function logout() {
    setToken(null)
    setUser(null)
    setBranchId(null)
    setBranches([])
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('branchId')
  }

  function selectBranch(id: number) {
    console.log('AuthContext.selectBranch chamado com id:', id)
    console.log('Salvando no localStorage...')
    localStorage.setItem('branchId', String(id))
    console.log('Atualizando estado...')
    setBranchId(id)
    console.log('Estado branchId atualizado para:', id)
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        branchId,
        branches,
        login,
        logout,
        selectBranch,
        isAuthenticated: !!token,
        hasBranch: !!branchId,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
