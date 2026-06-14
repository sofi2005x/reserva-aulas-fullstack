import React from 'react';
import styles from './FormTextarea.module.css';

const FormTextarea = ({ 
  label, 
  name, 
  value, 
  onChange, 
  error, 
  required = false,
  placeholder = '',
  rows = 4 
}) => {
  return (
    <div className={styles.container}>
      <label htmlFor={name} className={styles.label}>
        {label} {required && <span className={styles.required}>*</span>}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={`${styles.textarea} ${error ? styles.textareaError : ''}`}
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
};

export default FormTextarea;