import { useState } from "react";
import { Clapperboard, Search, Layers } from "lucide-react";
import GeradorMapa from "./GeradorMapa";
import GeradorMCena from "./GeradorMCena";
import styles from "./styles.Mapa.module.css";

export default function MapaCenas() {
  const [abaAtiva, setAbaAtiva] = useState("mapa"); // "mapa" | "cenas"
  const [busca, setBusca] = useState("");
  const [gridHex, setGridHex] = useState([]);
  const [hexSelecionadoCena, setHexSelecionadoCena] = useState(null);

  const handleAbrirMontadorQuadriculado = (r, c, tile) => {
    setHexSelecionadoCena({ r, c, tile });
    setAbaAtiva("cenas");
  };

  return (
    <div className={styles.mapaCenasContainer}>
      <div className={styles.mapaCenasHeader}>
        <div className={styles.mapaCenasAbas}>
          <button
            type="button"
            className={`${styles.mapaCenasBotaoAba} ${abaAtiva === "mapa" ? styles.mapaCenasAbaAtiva : ""}`}
            onClick={() => {
              setAbaAtiva("mapa");
              setBusca("");
            }}
          >
            MAPA HEXAGONAL
          </button>

          <button
            type="button"
            className={`${styles.mapaCenasBotaoAba} ${abaAtiva === "cenas" ? styles.mapaCenasAbaAtiva : ""}`}
            onClick={() => {
              setAbaAtiva("cenas");
              setBusca("");
            }}
          >
            <Clapperboard size={16} /> GERADOR DE CENAS
          </button>
        </div>

        <div className={styles.mapaCenasBusca}>
          <Search size={18} className={styles.mapaCenasBuscaIcone} />
          <input
            type="text"
            placeholder={
              abaAtiva === "mapa"
                ? "Filtrar referência..."
                : "Buscar cena ou submapa..."
            }
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.mapaCenasConteudo}>
        {abaAtiva === "mapa" ? (
          <div className={styles.mapaCenasSecao}>
            <div className={styles.mapaCenasSubHeader}>
              <div>
                <h3>MAPA HEXAGONAL</h3>
                <p>
                  Duplo clique em um hexágono abre a edição do tile; escolha um hexágono para abrir no Gerador de Cenas.
                </p>
              </div>

              <button
                type="button"
                className={styles.mapaCenasBtnSecundario}
                onClick={() => setAbaAtiva("cenas")}
              >
                <Layers size={15} /> GERADOR DE CENAS
              </button>
            </div>

            <div className={styles.mapaCenasHost}>
              <GeradorMapa
                modoCena={false}
                gridHex={gridHex}
                setGridHex={setGridHex}
              />
            </div>
          </div>
        ) : hexSelecionadoCena ? (
          <div className={styles.mapaCenasHostCena}>
            <GeradorMCena
              hexSelecionado={hexSelecionadoCena}
              gridHex={gridHex}
              setGridHex={setGridHex}
              onVoltarMapaSelecao={() => setHexSelecionadoCena(null)}
              onVoltarMacro={() => {
                setHexSelecionadoCena(null);
                setAbaAtiva("mapa");
              }}
            />
          </div>
        ) : (
          <div className={styles.mapaCenasSecao}>
            <div className={styles.mapaCenasSubHeader}>
              <div>
                <h3>Selecione um Hexágono do Mapa</h3>
                <p>Clique duplo em qualquer célula para abrir o montador de mapa quadriculado com cena.</p>
              </div>

              <button
                type="button"
                className={styles.mapaCenasBtnSecundario}
                onClick={() => setAbaAtiva("mapa")}
              >
                VOLTAR AO MAPA HEXAGONAL
              </button>
            </div>

            <div className={styles.mapaCenasHostCena}>
              <GeradorMapa
                modoCena={true}
                gridHex={gridHex}
                setGridHex={setGridHex}
                onDoubleClickHex={handleAbrirMontadorQuadriculado}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}