/**
 * ================================================================
 * TARJETAS DE ESTADÍSTICAS
 * ================================================================
 * 
 * Muestra un resumen con contadores por estado de reserva
 * 
 * ================================================================
 */

const AdminStatsCards = ({ stats, loading }) => {
    const cards = [
        {
            title: 'Total',
            value: stats.total || 0,
            color: '#ffeba7',
            icon: '📊'
        },
        {
            title: 'Pendientes',
            value: stats.pendiente || 0,
            color: '#ff9800',
            icon: '⏳'
        },
        {
            title: 'Aprobadas',
            value: stats.aprobada || 0,
            color: '#4caf50',
            icon: '✅'
        },
        {
            title: 'Rechazadas',
            value: stats.rechazada || 0,
            color: '#f44336',
            icon: '❌'
        },
        {
            title: 'Canceladas',
            value: stats.cancelada || 0,
            color: '#9e9e9e',
            icon: '🗑️'
        }
    ];

    if (loading) {
        return (
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', 
                gap: '1rem',
                marginBottom: '2rem'
            }}>
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} style={{ 
                        backgroundColor: '#1f2029', 
                        padding: '1.5rem', 
                        borderRadius: '12px',
                        textAlign: 'center'
                    }}>
                        <div style={{ height: '20px', backgroundColor: '#2a2b3a', borderRadius: '4px', marginBottom: '0.5rem' }}></div>
                        <div style={{ height: '30px', backgroundColor: '#2a2b3a', borderRadius: '4px' }}></div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', 
            gap: '1rem',
            marginBottom: '2rem'
        }}>
            {cards.map((card, index) => (
                <div 
                    key={index}
                    style={{
                        backgroundColor: '#1f2029',
                        padding: '1.5rem',
                        borderRadius: '12px',
                        textAlign: 'center',
                        borderBottom: `3px solid ${card.color}`,
                        transition: 'transform 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{card.icon}</div>
                    <div style={{ fontSize: '0.85rem', color: '#d3d3d3', marginBottom: '0.5rem' }}>{card.title}</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: card.color }}>{card.value}</div>
                </div>
            ))}
        </div>
    );
};

export default AdminStatsCards;