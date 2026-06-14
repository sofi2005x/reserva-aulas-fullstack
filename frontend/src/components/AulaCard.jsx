import React from 'react';
import styles from '../styles/AulaCard.module.css';

const AulaCard = ({ aula }) => {
    const imagenAula = (aula.imagenUrl) ? aula.imagenUrl : "https://www.basicas.unlu.edu.ar/sites/www.basicas.unlu.edu.ar/files/site/Aula%20hibrida.jpeg";

    return (
        <div className={styles.card}>
            <div className={styles.imageContainer}>
                <img
                    src={imagenAula}
                    alt={`Aula ${aula.nombre}`}
                    className={styles.image}
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x300?text=Aula';
                    }}
                />
                <div className={styles.capacidadBadge}>
                    <span className={styles.capacidadIcon}>👥</span>
                    <span>{aula.capacidad} personas</span>
                </div>
            </div>

            <div className={styles.content}>
                <h3 className={styles.title}>{aula.nombre}</h3>

                <div className={styles.ubicacion}>
                    <span className={styles.ubicacionIcon}>📍</span>
                    <span>{aula.ubicacion}</span>
                </div>

                <div className={styles.recursos}>
                    <h4 className={styles.recursosTitle}>Recursos disponibles:</h4>
                    <ul className={styles.recursosList}>
                        {aula.recursos && aula.recursos.slice(0, 4).map((recurso, index) => (
                            <li key={index} className={styles.recursoItem}>
                                <span className={styles.recursoIcon}>✓</span>
                                {recurso}
                            </li>
                        ))}
                        {aula.recursos && aula.recursos.length > 4 && (
                            <li className={styles.masRecursos}>
                                +{aula.recursos.length - 4} más
                            </li>
                        )}
                    </ul>
                </div>

                <button className={styles.reservarButton}>
                    Reservar Aula
                </button>
            </div>
        </div>
    );
};

export default AulaCard;