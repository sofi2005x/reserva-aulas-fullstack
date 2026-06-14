import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { reservasService } from '../services/reservasService'
import './listadoReservas.css'

function ListadoReservas() {
  const navigate = useNavigate()
  // Estado principal con todas las reservas cargadas desde el backend
  const [reservas, setReservas] = useState([])

  // Estado que mantiene las reservas después de aplicar los filtros
  const [reservasFiltradas, setReservasFiltradas] = useState([])

  // Lista de aulas únicas que se usan en el filtro de aula
  const [aulas, setAulas] = useState([])

  // Filtros de búsqueda para aplicar sobre las reservas
  const [filtros, setFiltros] = useState({
    estado: '',
    aula: '',
    fechaInicio: '',
    fechaFin: ''
  })

  // Indicador de carga para mostrar la UI de loading
  const [loading, setLoading] = useState(true)

  // Mensaje de error en caso de fallo al cargar reservas
  const [error, setError] = useState('')

  useEffect(() => {
    // Cargar las reservas cuando el componente se monte
    const cargarReservas = async () => {
      try {
        setLoading(true)
        setError('')

        // Petición al backend para obtener la lista de reservas
        const response = await reservasService.obtenerReservas()

        if (response?.success) {
          const datos = response.data || []
          setReservas(datos)
          setReservasFiltradas(datos)

          // Extraer nombres de aulas únicos para mostrar en el filtro
          const aulasUnicas = Array.from(
            new Set(
              datos
                .map((reserva) => reserva.aula?.nombre || reserva.aulaNombre)
                .filter(Boolean)
            )
          )
          setAulas(aulasUnicas)
        } else {
          setError(response?.message || 'No se pudo cargar el listado de reservas.')
        }
      } catch (err) {
        console.error('Error cargando reservas:', err)
        setError('Error al cargar el listado de reservas.')
      } finally {
        setLoading(false)
      }
    }

    cargarReservas()
  }, [])

  useEffect(() => {
    // Volver a aplicar los filtros cada vez que cambien los datos o los criterios
    const aplicarFiltros = () => {
      if (!reservas.length) {
        setReservasFiltradas([])
        return
      }

      const filtroInicio = filtros.fechaInicio
        ? new Date(`${filtros.fechaInicio}T00:00:00`)
        : null
      const filtroFin = filtros.fechaFin
        ? new Date(`${filtros.fechaFin}T23:59:59`)
        : null

      const resultado = reservas.filter((reserva) => {
        const estadoReserva = reserva.estado || 'pendiente'
        const nombreAula = reserva.aula?.nombre || reserva.aulaNombre || ''
        const fechaInicioReserva = new Date(reserva.fechaInicio)
        const fechaFinReserva = new Date(reserva.fechaFin)

        if (filtros.estado && estadoReserva !== filtros.estado) {
          return false
        }

        if (filtros.aula && nombreAula !== filtros.aula) {
          return false
        }

        if (filtroInicio && fechaFinReserva < filtroInicio) {
          return false
        }

        if (filtroFin && fechaInicioReserva > filtroFin) {
          return false
        }

        return true
      })

      setReservasFiltradas(resultado)
    }

    aplicarFiltros()
  }, [reservas, filtros])

  // Actualiza el estado de filtros cuando el usuario cambia un control
  const handleFiltroChange = (event) => {
    const { name, value } = event.target
    setFiltros((prev) => ({ ...prev, [name]: value }))
  }

  // Limpia todos los filtros y vuelve al listado completo
  const limpiarFiltros = () => {
    setFiltros({ estado: '', aula: '', fechaInicio: '', fechaFin: '' })
  }

  // Navega al detalle de una reserva
  const verDetalle = (reservaId) => {
    navigate(`/reservas/${reservaId}`)
  }

  return (
    <div className="container">
      <div className="pageHeader">
        <h1>Listado de Reservas</h1>
        <p>Busca, filtra y revisa las reservas activas en el sistema.</p>
      </div>

      {loading && <div className="message">Cargando reservas...</div>}
      {error && <div className="errorMessage">{error}</div>}

      {!loading && !error && (
        <>
          {/* Controles de filtrado para estado, aula y rango de fechas */}
          <div className="filters">
            <div className="filterItem">
              <label>Estado</label>
              <select name="estado" value={filtros.estado} onChange={handleFiltroChange}>
                <option value="">Todos</option>
                <option value="pendiente">Pendiente</option>
                <option value="aprobada">Aprobada</option>
                <option value="rechazada">Rechazada</option>
                <option value="cancelada">Cancelada</option>
              </select>
            </div>

            <div className="filterItem">
              <label>Aula</label>
              <select name="aula" value={filtros.aula} onChange={handleFiltroChange}>
                <option value="">Todas</option>
                {aulas.map((nombreAula) => (
                  <option key={nombreAula} value={nombreAula}>{nombreAula}</option>
                ))}
              </select>
            </div>

            <div className="filterItem">
              <label>Desde</label>
              <input
                type="date"
                name="fechaInicio"
                value={filtros.fechaInicio}
                onChange={handleFiltroChange}
              />
            </div>

            <div className="filterItem">
              <label>Hasta</label>
              <input
                type="date"
                name="fechaFin"
                value={filtros.fechaFin}
                onChange={handleFiltroChange}
              />
            </div>

            <div className="filterActions">
              <button type="button" className="filterButton" onClick={limpiarFiltros}>
                Limpiar filtros
              </button>
            </div>
          </div>

          <div className="summary">
            <span>Total de reservas: {reservasFiltradas.length}</span>
          </div>

          {reservasFiltradas.length === 0 ? (
            <div className="message">No se encontraron reservas.</div>
          ) : (
            <div className="tableWrapper">
              <table className="reservasTable">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Aula</th>
                    <th>Fecha inicio</th>
                    <th>Fecha fin</th>
                    <th>Estado</th>
                    <th>Motivo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {reservasFiltradas.map((reserva) => (
                    <tr key={reserva.id || reserva._id}>
                      <td>{reserva.id || reserva._id}</td>
                      <td>{reserva.aula?.nombre || reserva.aulaNombre || '—'}</td>
                      <td>{new Date(reserva.fechaInicio).toLocaleString('es-ES')}</td>
                      <td>{new Date(reserva.fechaFin).toLocaleString('es-ES')}</td>
                      <td>{reserva.estado || 'pendiente'}</td>
                      <td>{reserva.motivo || 'Sin motivo'}</td>
                      <td>
                        <button
                          className="verDetalleBtn verDetalleBtn-table"
                          onClick={() => verDetalle(reserva.id || reserva._id)}
                        >
                          Ver Detalle
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default ListadoReservas