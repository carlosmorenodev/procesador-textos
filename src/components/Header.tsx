import React from 'react'
import styles from './Header.module.css'

const Header = () => {
  return (
    <div className={styles.mainHeader}>
      <div className={styles.logo}>LOGO</div>
      <div className={styles.actions}>
        <button>Abrir</button>
        <button>Exportar</button>
        <button>Guardar</button>
      </div>
    </div>
  )
}

export default Header