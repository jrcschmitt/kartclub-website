import { storeLinks } from '../../lib/site';
import styles from './styles.module.css';

/**
 * Os botões das lojas. Enquanto o app não está publicado (link nulo), o botão aparece
 * desativado, com "Em breve".
 */
export default function StoreButtons() {
  return (
    <ul className={styles.list}>
      {storeLinks().map(({ store, label, href }) => (
        <li key={store}>
          {href ? (
            <a className={styles.button} href={href} rel="noopener">
              <span className={styles.caption}>Baixe na</span>
              <span className={styles.label}>{label}</span>
            </a>
          ) : (
            <span
              className={`${styles.button} ${styles.soon}`}
              aria-label={`${label}, em breve`}
            >
              <span className={styles.caption}>Em breve na</span>
              <span className={styles.label}>{label}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
