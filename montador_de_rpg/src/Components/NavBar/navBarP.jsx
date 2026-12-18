import { useState } from 'react';
import styles from './styles.navBarG.module.css';

const STATUS_CLASS = {
  online: styles.online,
  afk: styles.fk,
  offline: styles.offline,
};

export default function NavBarJogadores({ participantes }) {
  const lista = participantes?.length
    ? participantes
    : [
        { id: "gm", sigla: "GM", nome: "Mestre", status: "online", extraClass: styles.mestre },
        { id: "al", sigla: "AL", nome: "Aldric", status: "online", extraClass: "" },
        { id: "se", sigla: "SE", nome: "Sena", status: "afk", extraClass: styles.standby },
        { id: "br", sigla: "BR", nome: "Brennan (ausente)", status: "offline", extraClass: styles.ausente },
      ];

  return (
    <div className={styles.jogadores}>
      {lista.map((p) => (
        <div
          key={p.id}
          className={`${styles.jogador} ${p.extraClass || ""}`}
          title={p.nome}
        >
          {p.sigla}
          <div className={STATUS_CLASS[p.status] || styles.offline} />
        </div>
      ))}
    </div>
  );
}