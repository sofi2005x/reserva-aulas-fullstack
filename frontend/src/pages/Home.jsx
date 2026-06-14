import React, { useState, useMemo } from 'react';
import { useAulas } from '../hooks/useAula';
import AulasGrid from '../components/AulasGrid';
import Filters from '../components/Filters';
import SearchBar from '../components/SearchBar';
import styles from '../styles/Home.module.css';

const Home = () => {
  const {
    aulas,
    loading,
    error,
    filters,
    actualizarFiltro,
    aplicarFiltros,
    limpiarFiltros
  } = useAulas();

  const [searchTerm, setSearchTerm] = useState('');

  // Filtrar aulas por término de búsqueda (nombre o ubicación)
  const aulasFiltradas = useMemo(() => {
    if (!searchTerm.trim()) return aulas;

    return aulas.filter(aula =>
      aula.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      aula.ubicacion.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [aulas, searchTerm]);

  return (
    <div className={styles.homeContainer}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          📚 Sistema de Reserva de Aulas
        </h1>
        <p className={styles.subtitle}>
          Encuentra y reserva el aula perfecta para tus actividades
        </p>
      </header>

      <div className={styles.searchSection}>
        <SearchBar
          onSearch={setSearchTerm}
          value={searchTerm}
        />
      </div>

      <div className={styles.mainContent}>
        <aside className={styles.sidebar}>
          <Filters
            filters={filters}
            onFilterChange={actualizarFiltro}
            onApplyFilters={aplicarFiltros}
            onClearFilters={limpiarFiltros}
          />
        </aside>

        <main className={styles.content}>
          <div className={styles.resultsInfo}>
            <p>
              {aulasFiltradas.length} aula(s) encontrada(s)
            </p>
          </div>

          <AulasGrid
            aulas={aulasFiltradas}
            loading={loading}
            error={error}
          />
        </main>
      </div>
    </div>
  );
};

export default Home;