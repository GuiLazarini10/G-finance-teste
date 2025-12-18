// Seleção de Filial
// - Lista filiais do usuário
// - Ao clicar, salva filial e vai ao dashboard
// - Botão voltar e estados de carregamento
import { useAuth } from '../AuthContext'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

export function BranchSelectPage() {
  const { branches, selectBranch, user, branchId } = useAuth()
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    console.log('BranchSelectPage - branchId mudou:', branchId)
    if (branchId && selectedId) {
      console.log('Navegando para dashboard...')
      navigate('/', { replace: true })
    }
  }, [branchId, selectedId, navigate])

  function handleSelect(id: number) {
    console.log('=== Clique na filial ===')
    console.log('ID selecionado:', id)
    console.log('Branches disponíveis:', branches)
    setSelectedId(id)
    selectBranch(id)
    console.log('selectBranch chamado')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-80">
        <div className="mb-5 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-500 hover:text-gray-700"
            title="Voltar"
          >
            ← 
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900 mb-1">Selecionar Filial</h1>
            <p className="text-xs text-gray-500">Olá, {user?.nome}</p>
          </div>
        </div>

        {branches.length === 0 && (
          <div className="text-center py-6">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        )}

        <div className="space-y-2">
          {branches.map((branch) => (
            <button
              key={branch.id}
              onClick={() => handleSelect(branch.id)}
              disabled={!!selectedId}
              className="w-full px-3 py-2 bg-gray-50 hover:bg-blue-500 hover:text-white text-left rounded-lg transition-all duration-200 text-sm font-medium text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {selectedId === branch.id ? 'Carregando...' : branch.nome}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
