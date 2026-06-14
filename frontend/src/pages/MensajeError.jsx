import React from 'react';

const MensajeError = ({ mensaje, onCerrar, tipo = 'error' }) => {
  return (
    <div className={`mensaje-${tipo}`} style={{ 
      padding: '1rem', 
      marginBottom: '1rem', 
      borderRadius: '4px',
      backgroundColor: tipo === 'error' ? '#f8d7da' : '#d1ecf1',
      color: tipo === 'error' ? '#721c24' : '#0c5460',
      border: `1px solid ${tipo === 'error' ? '#f5c6cb' : '#bee5eb'}`
    }}>
      <span className="icono-error" style={{ marginRight: '0.5rem' }}>
        {tipo === 'error' ? '⚠️' : 'ℹ️'}
      </span>
      <span>{mensaje}</span>
      {onCerrar && (
        <button 
          onClick={onCerrar}
          style={{
            marginLeft: '1rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 'inherit',
            color: 'inherit'
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default MensajeError;