// Rota protegida
// - Exige usuário autenticado
// - Exige filial selecionada
// - Redireciona para login ou seleção de filial conforme necessário
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, hasBranch } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!hasBranch) {
    return <Navigate to="/select-branch" replace />
  }

  return <>{children}</>
}
