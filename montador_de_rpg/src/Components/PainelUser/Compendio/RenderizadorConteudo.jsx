import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import styles from "./styles.Compendio.module.css";

const MAPA_ALINHAMENTO = {
  esquerda: styles.alinhadoEsquerda,
  left: styles.alinhadoEsquerda,
  centro: styles.alinhadoCentro,
  center: styles.alinhadoCentro,
  direita: styles.alinhadoDireita,
  right: styles.alinhadoDireita,
  justificado: styles.alinhadoJustificado,
  justify: styles.alinhadoJustificado,
};

export default function RenderizadorConteudo({ blocos }) {
  if (!blocos) return null;

  return blocos.map((bloco, i) => {
    switch (bloco.tipo) {
      case "texto": {
        const chaveAlinhamento = String(bloco.alinhamento || "").toLowerCase();
        const classeAlinhamento = MAPA_ALINHAMENTO[chaveAlinhamento] || "";

        return (
          <div
            key={i}
            className={`${styles.blocoTexto} ${classeAlinhamento}`.trim()}
          >
            <ReactMarkdown remarkPlugins={[remarkBreaks]}>{bloco.texto}</ReactMarkdown>
          </div>
        );
      }

      case "imagem":
        return (
          <div key={i} className={styles.blocoImagem}>
            <img src={bloco.src} alt={bloco.legenda || ""} />
            {bloco.legenda && <p className={styles.legenda}>{bloco.legenda}</p>}
          </div>
        );

      case "tabela":
        return (
          <div key={i} className={styles.blocoTabela}>
            {bloco.titulo && <h3>{bloco.titulo}</h3>}
            <table>
              <thead>
                <tr>
                  {bloco.cabecalho.map((h, idx) => (
                    <th key={idx}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bloco.linhas.map((linha, j) => (
                  <tr key={j}>
                    {linha.map((cel, k) => (
                      <td key={k}>
                        <ReactMarkdown>{cel}</ReactMarkdown>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "colunas":
        return (
          <div key={i} className={styles.blocoColunas}>
            {bloco.colunas.map((col, j) => {
              const colArray = Array.isArray(col) ? col : [col];
              return (
                <div key={j} className={styles.coluna}>
                  <RenderizadorConteudo blocos={colArray} />
                </div>
              );
            })}
          </div>
        );

      case "citacao":
        return (
          <blockquote key={i} className={styles.blocoCitacao}>
            <ReactMarkdown>{bloco.texto}</ReactMarkdown>
          </blockquote>
        );

      default:
        return null;
    }
  });
}
