import React from 'react';
import styles from '../styles/SearchBar.module.css';

const SearchBar = ({ onSearch, value }) => {
    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch(value);
    };

    return (
        <form onSubmit={handleSubmit} className={styles.searchForm}>
            <input
                type="text"
                placeholder="Buscar aula por nombre o ubicación..."
                value={value}
                onChange={(e) => onSearch(e.target.value)}
                className={styles.searchInput}
            />
            <button type="submit" className={styles.searchButton}>
                🔍 Buscar
            </button>
        </form>
    );
};

export default SearchBar;