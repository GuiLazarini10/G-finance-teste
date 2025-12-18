// Ponto de entrada do Front
// - Monta a aplicação React no elemento root
// - Usa StrictMode para avisos úteis em desenvolvimento
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
