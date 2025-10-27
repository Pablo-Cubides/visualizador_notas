import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { GraduationCap, Upload, Search, Home } from 'lucide-react'
import ConsultaPage from './components/ConsultaPage'
import AdminPage from './components/AdminPage'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('home')

  const renderPage = () => {
    switch (currentPage) {
      case 'consulta':
        return <ConsultaPage onBack={() => setCurrentPage('home')} />
      case 'admin':
        return <AdminPage onBack={() => setCurrentPage('home')} />
      default:
        return <HomePage />
    }
  }

  const HomePage = () => (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="notavista-gradient text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center mb-4">
            <GraduationCap className="h-12 w-12 mr-3" />
            <h1 className="text-4xl font-bold">NotaVista</h1>
          </div>
          <p className="text-xl text-blue-100">
            Sistema de consulta de calificaciones universitarias
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              ¿Qué deseas hacer?
            </h2>
            <p className="text-lg text-gray-600">
              Selecciona una opción para continuar
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Consulta de Estudiantes */}
            <Card className="notavista-card cursor-pointer transform hover:scale-105 transition-transform duration-200"
                  onClick={() => setCurrentPage('consulta')}>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-blue-100 rounded-full w-fit">
                  <Search className="h-8 w-8 text-blue-700" />
                </div>
                <CardTitle className="text-xl text-gray-800">
                  Consultar Calificaciones
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Busca tus calificaciones por universidad, curso y código personal
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  className="w-full notavista-button-primary"
                  onClick={() => setCurrentPage('consulta')}
                >
                  Consultar Notas
                </Button>
              </CardContent>
            </Card>

            {/* Panel de Administración */}
            <Card className="notavista-card cursor-pointer transform hover:scale-105 transition-transform duration-200"
                  onClick={() => setCurrentPage('admin')}>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-blue-100 rounded-full w-fit">
                  <Upload className="h-8 w-8 text-blue-700" />
                </div>
                <CardTitle className="text-xl text-gray-800">
                  Panel de Administración
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Sube archivos Excel con calificaciones de estudiantes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  className="w-full notavista-button-secondary"
                  onClick={() => setCurrentPage('admin')}
                >
                  Acceder al Panel
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Features Section */}
          <div className="mt-16">
            <h3 className="text-2xl font-bold text-center text-gray-800 mb-8">
              Características del Sistema
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="mx-auto mb-4 p-3 bg-blue-50 rounded-full w-fit">
                  <GraduationCap className="h-6 w-6 text-blue-700" />
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Fácil Consulta</h4>
                <p className="text-sm text-gray-600">
                  Busca tus calificaciones de forma rápida y sencilla
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 p-3 bg-blue-50 rounded-full w-fit">
                  <Upload className="h-6 w-6 text-blue-700" />
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Carga Masiva</h4>
                <p className="text-sm text-gray-600">
                  Sube archivos Excel con múltiples calificaciones
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 p-3 bg-blue-50 rounded-full w-fit">
                  <Search className="h-6 w-6 text-blue-700" />
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Búsqueda Inteligente</h4>
                <p className="text-sm text-gray-600">
                  Filtros por universidad y curso para resultados precisos
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-600">
            © 2025 NotaVista - Sistema de consulta de calificaciones
          </p>
        </div>
      </footer>
    </div>
  )

  return (
    <div className="App">
      {renderPage()}
    </div>
  )
}

export default App

