import { useState, useEffect, useCallback } from 'react'
import { usuarioService } from '../services/usuarioService'

export const useUsuarios = () => {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const cargarUsuarios = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const data = await usuarioService.getAll()
      setUsuarios(data)
    } catch (err) {
      setUsuarios([])
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    cargarUsuarios()
  }, [cargarUsuarios])

  return {
    usuarios,
    loading,
    error,
    recargar: cargarUsuarios
  }
}