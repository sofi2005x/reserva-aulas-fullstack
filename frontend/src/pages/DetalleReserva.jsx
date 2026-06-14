import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { reservasService } from '../services/reservasService'
import adminService from '../services/adminService'
import historialReservasService from '../services/historialReservaService'
import './DetalleReserva.css'

function DetalleReserva() {
  // Obtener el id de la reserva desde los parámetros de la ruta
  const { id } = useParams()

  // Estado local del componente
  const [reserva, setReserva] = useState(null)
  const [historial, setHistorial] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingHistorial, setLoadingHistorial] = useState(false)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    // Función asíncrona para consultar el backend y traer el detalle de la reserva
    const cargarReserva = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await reservasService.obtenerReservaPorId(id)

        if (response?.success) {
          setReserva(response.data)
        } else {
          setError(response?.message || 'No se encontró la reserva.')
        }
      } catch (err) {
        console.error('Error cargando detalle de reserva:', err)
        setError('Error al cargar el detalle de la reserva.')
      } finally {
        setLoading(false)
      }
    }

        // Cargar historial de la reserva
      const cargarHistorial = async () => {
      try {
        setLoadingHistorial(true)
        const response = await historialReservasService.obtenerHistorialPorReservaId(id)
        
        if (response?.success) {
          setHistorial(response.data)
        }
      } catch (err) {
        console.error('Error cargando historial:', err)
      } finally {
        setLoadingHistorial(false)
      }
    }

    // Solo intentar cargar si el id de la ruta está presente
    if (id) {
      cargarReserva()
      cargarHistorial()
    }
  }, [id])

  // Cancela la reserva usando el endpoint de la API
  const handleCancelarReserva = async () => {
    if (!reserva?.id && !reserva?._id) return

    try {
      setCancelling(true)
      setError('')

      const response = await adminService.cancelarReserva(reserva.id || reserva._id)
      if (response?.success) {
        setReserva((prev) => ({
          ...prev,
          estado: 'cancelada'
        }))
      } else {
        setError(response?.message || 'No se pudo cancelar la reserva.')
      }
    } catch (err) {
      console.error('Error cancelando reserva:', err)
      setError(err.response?.data?.message || 'Error al cancelar la reserva.')
    } finally {
      setCancelling(false)
    }
  }

  // Función para obtener el texto amigable de la acción
  const getAccionTexto = (accion) => {
    const acciones = {
      'creacion': 'Creación',
      'edicion': 'Edición',
      'aprobacion': 'Aprobación',
      'rechazo': 'Rechazo',
      'cancelacion': 'Cancelación'
    }
    return acciones[accion] || accion
  }

  // Función para obtener el color según la acción
  const getAccionColor = (accion) => {
    const colores = {
      'creacion': '#28a745',     // verde
      'edicion': '#17a2b8',       // celeste
      'aprobacion': '#007bff',    // azul
      'rechazo': '#dc3545',       // rojo
      'cancelacion': '#ffc107'    // amarillo
    }
    return colores[accion] || '#6c757d' // gris por defecto
  }

  // Formatear fecha
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="detalleContainer">
      <div className="detalleHeader">
        <h1>Detalle de la reserva</h1>

        {/* Sección de acciones: botones lado a lado */}
        <div className="detalleActions">
          {/* Botón para cancelar la reserva */}
          {!loading && !error && reserva && reserva.estado !== 'cancelada' && reserva.estado !== 'rechazada' && (
            <button
              type="button"
              className="cancelButton"
              onClick={handleCancelarReserva}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelando...' : 'Cancelar reserva'}
            </button>
          )}

          {/* Enlace para volver al listado de reservas */}
          <Link className="backLink" to="/reservas">Volver al listado</Link>
        </div>
      </div>

      {/* Mostrar estado de carga o mensaje de error cuando corresponda */}
      {loading && <div className="detalleMessage">Cargando detalle...</div>}
      {error && <div className="detalleError">{error}</div>}

      {/* Cuando la reserva está lista, mostrar sus datos */}
      {!loading && !error && reserva && (
        <>
          <div className="detalleCard">
            <h2>Información de la reserva</h2>
            <div className="detalleRow">
              <span className="detalleLabel">ID:</span>
              <span>{reserva.id || reserva._id}</span>
            </div>
            <div className="detalleRow">
              <span className="detalleLabel">Aula:</span>
              <span>{reserva.aula?.nombre || reserva.aulaNombre || '—'}</span>
            </div>
            <div className="detalleRow">
              <span className="detalleLabel">Fecha inicio:</span>
              <span>{new Date(reserva.fechaInicio).toLocaleString('es-ES')}</span>
            </div>
            <div className="detalleRow">
              <span className="detalleLabel">Fecha fin:</span>
              <span>{new Date(reserva.fechaFin).toLocaleString('es-ES')}</span>
            </div>
            <div className="detalleRow">
              <span className="detalleLabel">Estado:</span>
              <span className={`estadoBadge estado-${reserva.estado}`}>
                {reserva.estado || 'pendiente'}
              </span>
            </div>
            <div className="detalleRow">
              <span className="detalleLabel">Motivo:</span>
              <span>{reserva.motivo || 'Sin motivo'}</span>
            </div>
            <div className="detalleRow">
              <span className="detalleLabel">Observaciones:</span>
              <span>{reserva.observaciones || 'Sin observaciones'}</span>
            </div>
            <div className="detalleRow">
              <span className="detalleLabel">Solicitado por:</span>
              <span>{reserva.usuario?.nombre || reserva.usuarioNombre || 'No disponible'}</span>
            </div>
          </div>

          {/* Sección de historial */}
          <div className="historialCard">
            <h2>Historial de cambios</h2>
            
            {loadingHistorial ? (
              <div className="detalleMessage">Cargando historial...</div>
            ) : historial.length === 0 ? (
              <div className="historialVacio">No hay registros de historial para esta reserva</div>
            ) : (
              <div className="historialTimeline">
                {historial.map((item, index) => (
                  <div key={item.id} className="historialItem">
                    <div className="historialTimelineLine"></div>
                    <div className="historialContent">
                      <div className="historialHeader">
                        <div 
                          className="historialBadge"
                          style={{ backgroundColor: getAccionColor(item.accion) }}
                        >
                          {getAccionTexto(item.accion)}
                        </div>
                        <div className="historialFecha">
                          {formatearFecha(item.fechaHora)}
                        </div>
                      </div>
                      <div className="historialBody">
                        <div className="historialCambio">
                          {item.valorAnterior && (
                            <div className="cambioItem">
                              <span className="cambioLabel">Valor anterior:</span>
                              <span className="valorAnterior">{item.valorAnterior}</span>
                            </div>
                          )}
                          <div className="cambioItem">
                            <span className="cambioLabel">Valor nuevo:</span>
                            <span className="valorNuevo">{item.valorNuevo}</span>
                          </div>
                        </div>
                        {/* {item.datosExtra && (
                          <div className="historialExtra">
                            <small>Datos adicionales: {JSON.stringify(item.datosExtra)}</small>
                          </div>
                        )} */}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default DetalleReserva