import styles from "./styles.TarefaP.module.css";

export default function TarefaP({ tarefa }) {
  if (!tarefa) return null;

  const concluida = Boolean(tarefa.feito);

  return (
    <li className={`${styles.item} ${concluida ? styles.feito : ""}`}>
      <span
        className={`${styles.bolinha} ${concluida ? styles.bolinhaMarcada : ""}`}
        aria-hidden="true"
      />
      <span className={styles.texto}>{tarefa.descricao}</span>
    </li>
  );
}