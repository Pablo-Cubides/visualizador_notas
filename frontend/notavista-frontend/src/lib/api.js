// Configuración de la API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

// Utilidades para hacer peticiones HTTP
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  }

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  }

  try {
    const response = await fetch(url, config)
    
    // Si la respuesta no es JSON (como en uploads de archivos), retornar la respuesta directamente
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      return response
    }

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error || `Error ${response.status}: ${response.statusText}`)
    }

    return data
  } catch (error) {
    console.error(`Error en petición a ${url}:`, error)
    throw error
  }
}

// Funciones específicas para cada endpoint
export const api = {
  // Obtener universidades
  getUniversidades: () => apiRequest('/api/universidades'),

  // Obtener cursos por universidad
  getCursos: (universidad) => apiRequest(`/api/cursos?universidad=${encodeURIComponent(universidad)}`),

  // Consultar nota de estudiante
  getNota: (universidad, curso, codigo) => {
    const params = new URLSearchParams({
      universidad,
      curso,
      codigo
    })
    return apiRequest(`/api/nota?${params}`)
  },

  // Subir archivo Excel
  uploadFile: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    
    return apiRequest('/api/upload', {
      method: 'POST',
      headers: {}, // Dejar que el navegador establezca el Content-Type para FormData
      body: formData,
    })
  },

  // Obtener estadísticas
  getStats: () => apiRequest('/api/stats'),
}

// Utilidad para manejar errores de manera consistente
export const handleApiError = (error) => {
  if (error.message.includes('Failed to fetch')) {
    return 'Error de conexión. Verifica que el servidor esté funcionando.'
  }
  
  if (error.message.includes('404')) {
    return 'Recurso no encontrado.'
  }
  
  if (error.message.includes('500')) {
    return 'Error interno del servidor. Por favor intenta más tarde.'
  }
  
  return error.message || 'Error desconocido'
}

