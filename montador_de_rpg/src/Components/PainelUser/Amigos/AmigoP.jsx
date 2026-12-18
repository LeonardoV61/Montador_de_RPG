import styles from "./styles.AmigoP.module.css";

export default function AmigoP({ amigo }) {
  if (!amigo) return null;

  const estaOnline = amigo.online === true;

  return (
    <li className={styles.amigo}>
      <span>{amigo.nome || "Aventureiro"}</span>
      <div
        className={`${styles.ponto} ${estaOnline ? styles.online : styles.offline}`}
        title={estaOnline ? "Online" : "Offline"}
      />
    </li>
  );
}