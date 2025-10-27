import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { ArrowLeft, Search, GraduationCap, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { api, handleApiError } from '@/lib/api.js'

const ConsultaPage = ({ onBack }) => {
  const [universidades, setUniversidades] = useState([])
  const [cursos, setCursos] = useState([])
  const [selectedUniversidad, setSelectedUniversidad] = useState('')
  const [selectedCurso, setSelectedCurso] = useState('')
  const [codigo, setCodigo] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingCursos, setLoadingCursos] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  // Cargar universidades al montar el componente
  useEffect(() => {
    fetchUniversidades()
  }, [])

  // Cargar cursos cuando se selecciona una universidad
  useEffect(() => {
    if (selectedUniversidad) {
      fetchCursos(selectedUniversidad)
      setSelectedCurso('') // Resetear curso seleccionado
    } else {
      setCursos([])
      setSelectedCurso('')
    }
  }, [selectedUniversidad])

  const fetchUniversidades = async () => {
    try {
      const data = await api.getUniversidades()
      setUniversidades(data.universidades || [])
    } catch (error) {
      console.error('Error al cargar universidades:', error)
      setError(handleApiError(error))
    }
  }

  const fetchCursos = async (universidad) => {
    setLoadingCursos(true)
    try {
      const data = await api.getCursos(universidad)
      setCursos(data.cursos || [])
    } catch (error) {
      console.error('Error al cargar cursos:', error)
      setError(handleApiError(error))
    } finally {
      setLoadingCursos(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!selectedUniversidad || !selectedCurso || !codigo.trim()) {
      setError('Por favor completa todos los campos')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const data = await api.getNota(selectedUniversidad, selectedCurso, codigo.trim())
      setResult(data)
    } catch (error) {
      setError(handleApiError(error))
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setSelectedUniversidad('')
    setSelectedCurso('')
    setCodigo('')
    setResult(null)
    setError('')
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="notavista-gradient text-white py-6">
        <div className="container mx-auto px-4">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-white hover:bg-white/20 mr-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
            <div className="flex items-center">
              <GraduationCap className="h-8 w-8 mr-3" />
              <div>
                <h1 className="text-2xl font-bold">Consulta de Calificaciones</h1>
                <p className="text-blue-100">Busca tus notas por universidad y curso</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Formulario de Consulta */}
          <Card className="notavista-card mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Search className="h-5 w-5 mr-2 text-blue-700" />
                Buscar Calificación
              </CardTitle>
              <CardDescription>
                Completa todos los campos para consultar tu calificación
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Universidad */}
                <div className="space-y-2">
                  <Label htmlFor="universidad">Universidad</Label>
                  <Select value={selectedUniversidad} onValueChange={setSelectedUniversidad}>
                    <SelectTrigger className="notavista-select">
                      <SelectValue placeholder="Selecciona tu universidad" />
                    </SelectTrigger>
                    <SelectContent>
                      {universidades.map((universidad) => (
                        <SelectItem key={universidad} value={universidad}>
                          {universidad}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Curso */}
                <div className="space-y-2">
                  <Label htmlFor="curso">Curso</Label>
                  <Select 
                    value={selectedCurso} 
                    onValueChange={setSelectedCurso}
                    disabled={!selectedUniversidad || loadingCursos}
                  >
                    <SelectTrigger className="notavista-select">
                      <SelectValue 
                        placeholder={
                          loadingCursos 
                            ? "Cargando cursos..." 
                            : selectedUniversidad 
                              ? "Selecciona tu curso" 
                              : "Primero selecciona una universidad"
                        } 
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {cursos.map((curso) => (
                        <SelectItem key={curso} value={curso}>
                          {curso}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {loadingCursos && (
                    <div className="flex items-center text-sm text-gray-500">
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Cargando cursos...
                    </div>
                  )}
                </div>

                {/* Código del Estudiante */}
                <div className="space-y-2">
                  <Label htmlFor="codigo">Código del Estudiante</Label>
                  <Input
                    id="codigo"
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Ingresa tu código de estudiante"
                    className="notavista-input"
                  />
                </div>

                {/* Botones */}
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={loading || !selectedUniversidad || !selectedCurso || !codigo.trim()}
                    className="notavista-button-primary flex-1"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Consultando...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4 mr-2" />
                        Consultar Nota
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={resetForm}
                    variant="outline"
                    className="notavista-button-secondary"
                  >
                    Limpiar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Resultado */}
          {result && (
            <Card className="notavista-card border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="flex items-center text-green-800">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Calificación Encontrada
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Universidad:</span>
                      <p className="text-gray-800">{result.universidad}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Curso:</span>
                      <p className="text-gray-800">{result.curso}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Código:</span>
                      <p className="text-gray-800">{result.codigo}</p>
                    </div>
                    {result.nombre && (
                      <div>
                        <span className="font-medium text-gray-600">Nombre:</span>
                        <p className="text-gray-800">{result.nombre}</p>
                      </div>
                    )}
                  </div>
                  <div className="border-t pt-3">
                    <div className="text-center">
                      <span className="text-lg font-medium text-gray-600">Tu calificación es:</span>
                      <div className="text-3xl font-bold text-blue-700 mt-1">
                        {result.nota}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error */}
          {error && (
            <Alert className="border-red-200 bg-red-50">
              <XCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Instrucciones */}
          <Card className="notavista-card mt-8">
            <CardHeader>
              <CardTitle className="text-lg">Instrucciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Selecciona tu universidad de la lista desplegable</p>
                <p>• Elige el curso del cual deseas consultar tu calificación</p>
                <p>• Ingresa tu código de estudiante exactamente como aparece en los registros</p>
                <p>• Haz clic en "Consultar Nota" para ver tu calificación</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default ConsultaPage

