
import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './hooks/useAuth'
import LoginPage from './components/LoginPage'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Cadastramento from './components/Cadastramento'
import FichaTecnica from './components/FichaTecnica'

function App() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1426] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1F2937',
              color: '#F9FAFB',
              border: '1px solid #374151'
            },
            success: {
              style: {
                background: '#065F46',
                color: '#D1FAE5'
              }
            },
            error: {
              style: {
                background: '#7F1D1D',
                color: '#FEE2E2'
              }
            }
          }}
        />
        <LoginPage />
      </>
    )
  }

  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1F2937',
            color: '#F9FAFB',
            border: '1px solid #374151'
          },
          success: {
            style: {
              background: '#065F46',
              color: '#D1FAE5'
            }
          },
          error: {
            style: {
              background: '#7F1D1D',
              color: '#FEE2E2'
            }
          }
        }}
      />
      
      <Router>
        <div className="flex h-screen bg-gray-50">
          <Sidebar />
          
          <main className="flex-1 overflow-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/cadastramento" element={<Cadastramento />} />
              <Route path="/sintese" element={<div className="p-6"><h1 className="text-2xl font-bold">Síntese</h1><p>Em desenvolvimento...</p></div>} />
              <Route path="/ficha-tecnica" element={<FichaTecnica />} />
              <Route path="/integracoes" element={<div className="p-6"><h1 className="text-2xl font-bold">Integrações</h1><p>Em desenvolvimento...</p></div>} />
              <Route path="/aprendizado" element={<div className="p-6"><h1 className="text-2xl font-bold">Aprendizado</h1><p>Em desenvolvimento...</p></div>} />
              <Route path="/suporte" element={<div className="p-6"><h1 className="text-2xl font-bold">Suporte</h1><p>Em desenvolvimento...</p></div>} />
              <Route path="/configuracoes" element={<div className="p-6"><h1 className="text-2xl font-bold">Configurações</h1><p>Em desenvolvimento...</p></div>} />
            </Routes>
          </main>
        </div>
      </Router>
    </>
  )
}

export default App
