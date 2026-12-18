import styles from './styles.ItemInventario.module.css';

export default function ItemInventario({ icone, nome, info }) {
  return (
    <div className={styles.item}>
      {icone}
      <span className={styles.nome}>{nome}</span>
      <span className={styles.info}>{info}</span>
    </div>
  );
}