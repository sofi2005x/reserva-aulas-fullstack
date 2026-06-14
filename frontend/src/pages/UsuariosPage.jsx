import { useEffect, useState } from 'react'
import { usuarioService } from '../services/usuarioService'
import '../styles/App.css'

function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const cargarUsuarios = async () => {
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
  }

  useEffect(() => {
    cargarUsuarios()
  }, [])

  // Función para formatear la fecha
  const formatearFecha = (timestamp) => {
    if (!timestamp) return 'N/A'
    return new Date(timestamp).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Función para obtener el nombre completo
  const getNombreCompleto = (usuario) => {
    const nombre = usuario.firstName || ''
    const apellido = usuario.lastName || ''
    if (nombre && apellido) return `${nombre} ${apellido}`
    if (nombre) return nombre
    if (apellido) return apellido
    return usuario.username || 'Sin nombre'
  }

  return (
    <main className="app">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h1>Usuarios</h1>
            <p>Total de usuarios: {usuarios.length}</p>
          </div>
          <button type="button" onClick={cargarUsuarios} disabled={loading}>
            {loading ? 'Cargando...' : 'Recargar'}
          </button>
        </div>

        {error && <p className="message error">{error}</p>}

        {loading && <p className="message info">Cargando usuarios...</p>}

        {!loading && !error && usuarios.length === 0 && (
          <p className="message">
            No hay usuarios cargados. Verificá que el backend esté funcionando.
          </p>
        )}

        {!loading && usuarios.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Nombre completo</th>
                  <th>Email</th>
                  <th>Estado</th>
                  <th>Fecha creación</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id}>
                    <td>
                      <strong>{usuario.username}</strong>
                      <br />
                      <small className="user-id">{usuario.id.substring(0, 8)}...</small>
                    </td>
                    <td>{getNombreCompleto(usuario)}</td>
                    <td>{usuario.email || '-'}</td>
                    <td>
                      <span className={usuario.enabled ? 'estado-activo' : 'estado-inactivo'}>
                        {usuario.enabled ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="fecha">
                      {formatearFecha(usuario.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default UsuariosPage