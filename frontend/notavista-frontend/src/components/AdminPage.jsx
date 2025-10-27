import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { ArrowLeft, Upload, FileSpreadsheet, CheckCircle, XCircle, Loader2, Info, BarChart3 } from 'lucide-react'
import { api, handleApiError } from '@/lib/api.js'

const AdminPage = ({ onBack }) => {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null)
  const [error, setError] = useState('')
  const [stats, setStats] = useState(null)
  const fileInputRef = useRef(null)

  // Cargar estadísticas al montar el componente
  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const data = await api.getStats()
      setStats(data)
    } catch (error) {
      console.error('Error al cargar estadísticas:', error)
    }
  }

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      // Validar que sea un archivo Excel
      if (!selectedFile.name.toLowerCase().endsWith('.xlsx')) {
        setError('Por favor selecciona un archivo Excel (.xlsx)')
        setFile(null)
        return
      }
      
      // Validar tamaño del archivo (máximo 16MB)
      if (selectedFile.size > 16 * 1024 * 1024) {
        setError('El archivo es demasiado grande. Máximo 16MB permitido.')
        setFile(null)
        return
      }

      setFile(selectedFile)
      setError('')
      setUploadResult(null)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Por favor selecciona un archivo')
      return
    }

    setUploading(true)
    setError('')
    setUploadResult(null)

    try {
      const data = await api.uploadFile(file)
      setUploadResult(data)
      setFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      // Actualizar estadísticas después de una carga exitosa
      fetchStats()
    } catch (error) {
      setError(handleApiError(error))
    } finally {
      setUploading(false)
    }
  }

  const resetForm = () => {
    setFile(null)
    setError('')
    setUploadResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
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
              <Upload className="h-8 w-8 mr-3" />
              <div>
                <h1 className="text-2xl font-bold">Panel de Administración</h1>
                <p className="text-blue-100">Gestión de calificaciones estudiantiles</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Columna Principal - Subida de Archivos */}
            <div className="lg:col-span-2 space-y-6">
              {/* Formulario de Subida */}
              <Card className="notavista-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileSpreadsheet className="h-5 w-5 mr-2 text-blue-700" />
                    Subir Archivo de Calificaciones
                  </CardTitle>
                  <CardDescription>
                    Sube un archivo Excel (.xlsx) con las calificaciones de los estudiantes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Selector de Archivo */}
                  <div className="space-y-2">
                    <Label htmlFor="file">Archivo Excel</Label>
                    <Input
                      id="file"
                      type="file"
                      accept=".xlsx"
                      onChange={handleFileSelect}
                      ref={fileInputRef}
                      className="notavista-input"
                    />
                    {file && (
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Archivo seleccionado: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </div>
                    )}
                  </div>

                  {/* Botones */}
                  <div className="flex gap-3">
                    <Button
                      onClick={handleUpload}
                      disabled={!file || uploading}
                      className="notavista-button-primary flex-1"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Subiendo...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Subir Archivo
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={resetForm}
                      variant="outline"
                      className="notavista-button-secondary"
                    >
                      Limpiar
                    </Button>
                  </div>

                  {/* Progreso de Subida */}
                  {uploading && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Procesando archivo...</span>
                        <span>Por favor espera</span>
                      </div>
                      <Progress value={50} className="w-full" />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Resultado de la Subida */}
              {uploadResult && (
                <Card className="notavista-card border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="flex items-center text-green-800">
                      <CheckCircle className="h-5 w-5 mr-2" />
                      Archivo Procesado Exitosamente
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-600">Registros exitosos:</span>
                          <p className="text-2xl font-bold text-green-700">{uploadResult.successful_records}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Total de filas:</span>
                          <p className="text-2xl font-bold text-gray-700">{uploadResult.total_rows}</p>
                        </div>
                      </div>
                      
                      {uploadResult.errors && uploadResult.errors.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-700 mb-2">Errores encontrados:</h4>
                          <div className="bg-white rounded-lg p-3 max-h-32 overflow-y-auto">
                            {uploadResult.errors.map((error, index) => (
                              <p key={index} className="text-sm text-red-600 mb-1">
                                {error}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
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

              {/* Formato del Archivo */}
              <Card className="notavista-card">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Info className="h-5 w-5 mr-2 text-blue-700" />
                    Formato del Archivo Excel
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                      El archivo Excel debe contener las siguientes columnas:
                    </p>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-blue-700">universidad</span>
                          <p className="text-gray-600">Nombre de la universidad (requerido)</p>
                        </div>
                        <div>
                          <span className="font-medium text-blue-700">curso</span>
                          <p className="text-gray-600">Nombre del curso (requerido)</p>
                        </div>
                        <div>
                          <span className="font-medium text-blue-700">codigo</span>
                          <p className="text-gray-600">Código del estudiante (requerido)</p>
                        </div>
                        <div>
                          <span className="font-medium text-blue-700">nota</span>
                          <p className="text-gray-600">Calificación numérica (requerido)</p>
                        </div>
                        <div className="col-span-2">
                          <span className="font-medium text-gray-500">nombre</span>
                          <p className="text-gray-600">Nombre del estudiante (opcional)</p>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      <p>• El archivo debe estar en formato .xlsx</p>
                      <p>• Tamaño máximo: 16MB</p>
                      <p>• La primera fila debe contener los nombres de las columnas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Columna Lateral - Estadísticas */}
            <div className="space-y-6">
              {/* Estadísticas Generales */}
              <Card className="notavista-card">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <BarChart3 className="h-5 w-5 mr-2 text-blue-700" />
                    Estadísticas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {stats ? (
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-700">
                          {stats.total_records}
                        </div>
                        <p className="text-sm text-gray-600">Total de registros</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-700">
                          {stats.universidades_count}
                        </div>
                        <p className="text-sm text-gray-600">Universidades registradas</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <Loader2 className="h-6 w-6 mx-auto mb-2 animate-spin" />
                      Cargando estadísticas...
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Acciones Rápidas */}
              <Card className="notavista-card">
                <CardHeader>
                  <CardTitle className="text-lg">Acciones Rápidas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    onClick={fetchStats}
                    variant="outline" 
                    className="w-full notavista-button-secondary"
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Actualizar Estadísticas
                  </Button>
                  <Button 
                    onClick={() => window.location.href = '/consulta'}
                    variant="outline" 
                    className="w-full notavista-button-secondary"
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Ir a Consultas
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminPage

