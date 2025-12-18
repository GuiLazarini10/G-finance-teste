// Layout principal
// - Renderiza cabeçalho com navegação (Dashboard, Produtos, Vendas)
// - Mostra usuário e filial atual
// - Ações: trocar filial e sair
import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export function Layout({ children }: { children: ReactNode }) {
  const { user, branchId, branches, logout } = useAuth()
  const navigate = useNavigate()

  const currentBranch = branches.find((b) => b.id === branchId)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header minimalista e moderno */}
      <nav className="bg-white/80 backdrop-blur-xl border-b border-gray-200/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo minimalista */}
            <div className="flex items-center gap-12">
              <div className="flex items-center gap-2.5">
                <div className="text-2xl font-black text-gray-900 tracking-tight">G-Finance</div>
              </div>

              {/* Menu de navegação clean */}
              <div className="flex items-center gap-1">
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`
                  }
                >
                  <span className="text-base">📊</span>
                  <span>Dashboard</span>
                </NavLink>
                <NavLink
                  to="/products"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`
                  }
                >
                  <span className="text-base">📦</span>
                  <span>Produtos</span>
                </NavLink>
                <NavLink
                  to="/sales"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`
                  }
                >
                  <span className="text-base">💰</span>
                  <span>Vendas</span>
                </NavLink>
              </div>
            </div>

            {/* Actions direita */}
            <div className="flex items-center gap-3">
              {/* User info compacto */}
              <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-gray-100/80">
                <div className="w-7 h-7 bg-gray-900 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-xs">{user?.nome?.charAt(0) || 'U'}</span>
                </div>
                <div className="text-left">
                  <div className="text-xs font-semibold text-gray-900 leading-tight">{user?.nome}</div>
                  <div className="text-[10px] text-gray-500 leading-tight">{currentBranch?.nome || 'Sem filial'}</div>
                </div>
              </div>

              {/* Botões de ação minimalistas */}
              <button
                onClick={() => navigate('/select-branch')}
                className="px-3.5 py-2 text-xs font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all"
              >
                Trocar Filial
              </button>
              <button
                onClick={handleLogout}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-gray-900 hover:bg-gray-800 rounded-lg transition-all"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Conteúdo principal */}
      <main className="max-w-7xl mx-auto py-8 px-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}
