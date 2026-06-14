const API_URL = 'http://localhost:3000/api/v1/usuarios'

export const usuarioService = {
  // Obtener todos los usuarios
  async getAll() {
    try {
      const token = localStorage.getItem('accessToken')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      const response = await fetch(API_URL, { headers })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'No se pudieron cargar los usuarios')
      }

      // La API devuelve { success, count, data }
      if (result.success === false) {
        throw new Error(result.message || 'No se pudieron cargar los usuarios')
      }

      // Retornar el array de usuarios de result.data
      return Array.isArray(result.data) ? result.data : []
    } catch (error) {
      throw new Error(error.message || 'Error al conectar con el backend')
    }
  },

  // Obtener usuario por ID
  async getById(id) {
    try {
      const token = localStorage.getItem('accessToken')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      const response = await fetch(`${API_URL}/${id}`, { headers })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'No se pudo cargar el usuario')
      }

      return result.data || result
    } catch (error) {
      throw new Error(error.message || 'Error al obtener el usuario')
    }
  },

  // Crear usuario
  async create(usuarioData) {
    try {
      const token = localStorage.getItem('accessToken')
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      }

      const response = await fetch(API_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify(usuarioData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'No se pudo crear el usuario')
      }

      return result.data || result
    } catch (error) {
      throw new Error(error.message || 'Error al crear el usuario')
    }
  },

  // Actualizar usuario
  async update(id, usuarioData) {
    try {
      const token = localStorage.getItem('accessToken')
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      }

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(usuarioData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'No se pudo actualizar el usuario')
      }

      return result.data || result
    } catch (error) {
      throw new Error(error.message || 'Error al actualizar el usuario')
    }
  },

  // Eliminar usuario
  async delete(id) {
    try {
      const token = localStorage.getItem('accessToken')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'No se pudo eliminar el usuario')
      }

      return true
    } catch (error) {
      throw new Error(error.message || 'Error al eliminar el usuario')
    }
  }
}