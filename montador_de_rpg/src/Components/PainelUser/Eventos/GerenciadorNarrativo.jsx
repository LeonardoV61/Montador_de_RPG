import { useState, useRef } from "react";
import {
  Search,
  Users,
  Swords,
  CheckCircle,
  UploadCloud,
  ChevronLeft,
  AlertTriangle,
  UserCheck,
  ShieldAlert,
  Sparkles,
  PlusCircle,
  PackageCheck,
  Layers,
  Minimize2,
  HardDrive,
  Clock,
  Send,
  Zap,
  Archive,
} from "lucide-react";
import styles from "./styles.GerenciadorNarrativo.module.css";
import { useCampanha } from "../../../Routes/CampanhaContext";

function formatarMemoriaBytes(bytes = 0) {
  const valor = Number(bytes) || 0;
  if (valor < 1024) return `${valor} B`;
  if (valor < 1024 * 1024) return `${(valor / 1024).toFixed(1)} KB`;
  return `${(valor / (1024 * 1024)).toFixed(2)} MB`;
}

function calcularTamanhoBytes(item) {
  if (typeof item?.tamanhoBytes === "number" && item.tamanhoBytes > 0) {
    return item.tamanhoBytes;
  }
  return new Blob([JSON.stringify(item || {})]).size;
}

export default function GerenciadorNarrativo() {
  const { campanhaId, campanhaAtiva } = useCampanha();

  const [abaAtiva, setAbaAtiva] = useState("todos"); // "todos" | "em_cena" | "adicionados"
  const [filtroTipo, setFiltroTipo] = useState("todos"); // "todos" | "pnj" | "encontro" | "evento"
  const [busca, setBusca] = useState("");
  const [itemAberto, setItemAberto] = useState(null);
  const [pacotesExpandidos, setPacotesExpandidos] = useState({});

  const fileInputRef = useRef(null);

  const [pacotesNarrativos, setPacotesNarrativos] = useState([
    {
      id: "arco-ponte-quebrada",
      campanhaId: campanhaId ?? null,
      titulo: "ARCO: EMBOSCADA NA PONTE",
      categoria: "Combate & Intriga",
      descricao:
        "Atores e cenas ligados à emboscada na ponte suspensa e aos movimentos das sombras.",
      elementos: [
        {
          id: "pnj-2",
          tipoElemento: "pnj",
          titulo: "ELARA, A SOMBRA",
          subtitulo: "Assassina",
          categoria: "Facção Sombria",
          descricao:
            "Agente furtiva que opera nas sombras e observa os passos do grupo antes do confronto aberto.",
          destaque: "Hostil / Oportunista",
          gatilho:
            "Entra em cena se o grupo atravessar a ponte sem batedores ou se deixar rastros no vale.",
          ativo: true,
          standBy: false,
          externo: false,
          atributos: {
            Tendência: "Neutra e Má",
            "Local Atual": "Colinas da Ponte Quebrada",
            Facção: "Sussurros de Tenebra",
            Atitude: "Hostil / Oportunista",
          },
          detalhes:
            "Elara avalia a força do grupo à distância antes de agir. Se for pressionada, recua usando bombas de fumaça para reaparecer em encontros futuros.",
        },
        {
          id: "enc-1",
          tipoElemento: "encontro",
          titulo: "EMBOSCADA NA PONTE QUEBRADA",
          subtitulo: "Nível 4 (Médio)",
          categoria: "Combate Tático",
          descricao:
            "Bandidos nas colinas cortaram as cordas da ponte suspensa enquanto o grupo tenta atravessar.",
          destaque: "300 XP / Joias",
          gatilho:
            "Dispara ao pisar na metade da ponte ou se Elara for ativada na sessão.",
          ativo: true,
          standBy: true,
          externo: false,
          atributos: {
            "Tipo de Cena": "Combate / Terreno Perigoso",
            Ameaças: "4x Salteadores, 1x Atirador",
            Perigos: "Queda no rio (CD 15)",
            "Tempo Estimado": "45 min",
          },
          detalhes:
            "Ponto de Virada Narrativo:\nSe Elara (PNJ) estiver ativa na sessão, ela lidera este ataque pelas sombras e tenta focar os conjuradores.",
        },
      ],
    },
    {
      id: "arco-cripta-enxofre",
      campanhaId: campanhaId ?? null,
      titulo: "ARCO: TUMBA DO ENXOFRE",
      categoria: "Exploração / Perigo",
      descricao:
        "Cena de perigo complexo e gatilho de evento para câmaras seladas.",
      elementos: [
        {
          id: "enc-2",
          tipoElemento: "encontro",
          titulo: "CÂMARA DE GÁS DE ENXOFRE",
          subtitulo: "Nível 7 (Mortal)",
          categoria: "Armadilha / Puzzle",
          descricao:
            "As portas da tumba se trancam e um gás corrosivo começa a jorrar das estátuas.",
          destaque: "Baú de Mitril",
          gatilho:
            "Ativa quando o pedestal central é girado sem desarmar os selos rúnicos.",
          ativo: false,
          standBy: false,
          externo: false,
          atributos: {
            "Tipo de Cena": "Exploração / Perigo Complexo",
            Ameaças: "Armadilha de Tumba",
            Perigos: "Dano de Ácido (2d6/rodada)",
            "Tempo Estimado": "30 min",
          },
          detalhes:
            "Resolução:\nExige desarmar 3 runas na parede com testes de Investigação ou Arcanismo CD 18 antes que o gás ocupe toda a sala.",
        },
        {
          id: "evt-1",
          tipoElemento: "evento",
          titulo: "ECO DO SELAMENTO ANTIGO",
          subtitulo: "Evento de Ambiente",
          categoria: "Virada de Cena",
          descricao:
            "Um tremor profundo percorre os corredores e apaga tochas comuns ao redor da câmara.",
          destaque: "Gatilho de Tensão",
          gatilho:
            "Acontece após 3 rodadas dentro da câmara ou quando uma runa falha.",
          ativo: false,
          standBy: false,
          externo: false,
          atributos: {
            "Tipo de Cena": "Evento Ambiental",
            Ameaças: "Nenhuma direta",
            Perigos: "Penumbra repentina",
            "Tempo Estimado": "Imediato",
          },
          detalhes:
            "O som ecoa como um aviso de que o mecanismo de defesa da cripta entrou em fase crítica.",
        },
      ],
    },
    {
      id: "pacote-monarca-avulso",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: COROA E CORTE",
      categoria: "Intriga Política",
      descricao: "Ator principal de corte para negociações e decisões de reino.",
      elementos: [
        {
          id: "pnj-1",
          tipoElemento: "pnj",
          titulo: "REI THORALDI",
          subtitulo: "Monarca",
          categoria: "Corte Real",
          descricao:
            "Soberano cauteloso que mede cada palavra antes de conceder apoio militar ou privilégios.",
          destaque: "Cauteloso / Pragmático",
          gatilho:
            "Ativa quando o grupo apresenta provas da conspiração ou pede audiência formal.",
          ativo: true,
          standBy: false,
          externo: false,
          atributos: {
            Tendência: "Leal e Neutro",
            "Local Atual": "Salão do Conselho",
            Facção: "Coroa Real",
            Atitude: "Cauteloso / Pragmático",
          },
          detalhes:
            "Thoraldi exige provas concretas antes de romper tratados com casas nobres, mas recompensa lealdade comprovada.",
        },
      ],
    },
  ]);

  const [elementosAdicionados, setElementosAdicionados] = useState([
    {
      id: "ext-1",
      campanhaId: campanhaId ?? null,
      tipoElemento: "evento",
      titulo: "CHUVA DE CINZAS NO HORIZONTE",
      subtitulo: "Improviso de Mesa",
      categoria: "Evento Externo",
      descricao:
        "Mudança climática súbita usada para acelerar o ritmo ou forçar abrigo.",
      destaque: "Gatilho Livre",
      gatilho:
        "Dispare quando a cena perder ritmo ou quando o grupo acampar a céu aberto.",
      ativo: true,
      standBy: true,
      externo: true,
      atributos: {
        "Tipo de Cena": "Evento de Improviso",
        Ameaças: "Redução de visibilidade",
        Perigos: "Fadiga em marcha longa",
        "Tempo Estimado": "Variável",
      },
      detalhes:
        "Elemento cadastrado para improviso rápido durante a sessão.",
    },
  ]);

  function chaveSecao(secao, pacoteId) {
    return `${secao}:${pacoteId}`;
  }

  function alternarPacote(secao, pacoteId) {
    const chave = chaveSecao(secao, pacoteId);
    setPacotesExpandidos((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }));
  }

  function atualizarElementoLista(lista, id, updater) {
    return lista.map((item) => (item.id === id ? updater(item) : item));
  }

  function colocarEmStandBy(id, isAdicionado = false) {
    if (isAdicionado) {
      setElementosAdicionados((prev) =>
        atualizarElementoLista(prev, id, (el) => ({
          ...el,
          ativo: true,
          standBy: true,
        }))
      );
      return;
    }
    setPacotesNarrativos((prev) =>
      prev.map((pacote) => ({
        ...pacote,
        elementos: atualizarElementoLista(pacote.elementos, id, (el) => ({
          ...el,
          ativo: true,
          standBy: true,
        })),
      }))
    );
  }

  function trazerParaCena(id, isAdicionado = false) {
    if (isAdicionado) {
      setElementosAdicionados((prev) =>
        atualizarElementoLista(prev, id, (el) => ({
          ...el,
          ativo: true,
          standBy: false,
        }))
      );
      return;
    }
    setPacotesNarrativos((prev) =>
      prev.map((pacote) => ({
        ...pacote,
        elementos: atualizarElementoLista(pacote.elementos, id, (el) => ({
          ...el,
          ativo: true,
          standBy: false,
        })),
      }))
    );
  }

  function arquivarElemento(id, isAdicionado = false) {
    if (isAdicionado) {
      setElementosAdicionados((prev) =>
        atualizarElementoLista(prev, id, (el) => ({
          ...el,
          ativo: false,
          standBy: false,
        }))
      );
      return;
    }
    setPacotesNarrativos((prev) =>
      prev.map((pacote) => ({
        ...pacote,
        elementos: atualizarElementoLista(pacote.elementos, id, (el) => ({
          ...el,
          ativo: false,
          standBy: false,
        })),
      }))
    );
  }

  function prepararPacoteInteiro(secao, pacoteId) {
    setPacotesNarrativos((prev) =>
      prev.map((pacote) => {
        if (pacote.id !== pacoteId) return pacote;
        return {
          ...pacote,
          elementos: pacote.elementos.map((el) =>
            el.ativo ? el : { ...el, ativo: true, standBy: true }
          ),
        };
      })
    );
    setPacotesExpandidos((prev) => ({
      ...prev,
      [chaveSecao(secao, pacoteId)]: true,
    }));
  }

  function handleImportarDocumento(event) {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;

    const tipoDefinido =
      filtroTipo === "pnj" || filtroTipo === "encontro" || filtroTipo === "evento"
        ? filtroTipo
        : "evento";

    const novoElemento = {
      id: `ext-${Date.now()}`,
      campanhaId: campanhaId ?? null,
      tipoElemento: tipoDefinido,
      titulo: arquivo.name.replace(/\.[^/.]+$/, "").toUpperCase(),
      subtitulo: "Improviso / Arquivo",
      categoria: "Adicionado",
      descricao:
        "Elemento narrativo importado para apoio ou improviso na sessão.",
      destaque: "Pronto p/ Gatilho",
      gatilho: "Dispare quando a cena exigir uma reviravolta rápida.",
      ativo: true,
      standBy: true,
      externo: true,
      tamanhoBytes: arquivo.size,
      atributos: {
        "Tipo de Cena": tipoDefinido.toUpperCase(),
        Origem: arquivo.name,
        Estado: "Stand-by na Mesa",
        "Tempo Estimado": "Variável",
      },
      detalhes: `Arquivo catalogado: ${arquivo.name}. Pronto para ser disparado na mesa ou ajustado durante a sessão.`,
    };

    setElementosAdicionados((prev) => [novoElemento, ...prev]);
    event.target.value = "";
  }

  function renderIconeTipo(tipoElemento, size = 40, className = "") {
    if (tipoElemento === "pnj") {
      return <Users size={size} className={className} />;
    }
    if (tipoElemento === "evento") {
      return <Zap size={size} className={className} />;
    }
    return <Swords size={size} className={className} />;
  }

  function rotuloTipo(tipoElemento) {
    if (tipoElemento === "pnj") return "PNJ";
    if (tipoElemento === "evento") return "Evento";
    return "Encontro";
  }

  if (itemAberto) {
    const attrs = Object.entries(itemAberto.atributos || {});

    return (
      <div className={styles.containerGeral}>
        <div className={styles.telaLeituraWiki}>
          <div className={styles.headerLeitura}>
            <button
              type="button"
              className={styles.btnVoltar}
              onClick={() => setItemAberto(null)}
            >
              <ChevronLeft size={16} /> Voltar ao Painel
            </button>
            <div className={styles.tagGrupo}>
              <span className={styles.tagCampanhaLeitura}>
                {rotuloTipo(itemAberto.tipoElemento)}
              </span>
              <span className={styles.tagPapelLeitura}>
                {itemAberto.subtitulo}
              </span>
              <span className={styles.tagStatusLeitura}>
                {itemAberto.standBy
                  ? "Em Stand-by"
                  : itemAberto.ativo
                  ? "Em Cena"
                  : "Na Reserva"}
              </span>
            </div>
          </div>

          <div className={styles.corpoLeitura}>
            <div className={styles.layoutLeituraLivro}>
              <div className={styles.fichaTecnicaMagia}>
                <div className={styles.runaIconWrapper}>
                  {renderIconeTipo(
                    itemAberto.tipoElemento,
                    48,
                    styles.runaIconVisual
                  )}
                </div>
                <div className={styles.atributosGrid}>
                  {attrs.map(([chave, valor]) => (
                    <div key={chave}>
                      <strong>{chave}:</strong>
                      <p>{valor}</p>
                    </div>
                  ))}
                  <div>
                    <strong>Campanha:</strong>
                    <p>{campanhaAtiva?.nome || "Geral"}</p>
                  </div>
                </div>
              </div>

              <div className={styles.textoLeituraWrapper}>
                <h1 className={styles.tituloArtigoNpc}>{itemAberto.titulo}</h1>
                <div className={styles.divisorEstilizado} />

                {itemAberto.gatilho && (
                  <div className={styles.blocoGatilhoDetalhe}>
                    <div className={styles.gatilhoTitulo}>
                      <Zap size={16} />
                      <span>Gatilho Prático de Mesa</span>
                    </div>
                    <p>{itemAberto.gatilho}</p>
                  </div>
                )}

                <p className={styles.textoLoreNpc}>{itemAberto.detalhes}</p>

                <div className={styles.caixaAlertaLeitura}>
                  <UserCheck size={18} />
                  <span>
                    Elementos ativos e gatilhos ajudam a conduzir transições
                    sem quebrar o ritmo da sessão.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const termoBusca = busca.trim().toLowerCase();

  const mesmaCampanha = (item) => {
    if (!campanhaId || !item.campanhaId) return true;
    return item.campanhaId === campanhaId;
  };

  const bateTipo = (item) => {
    if (filtroTipo === "todos") return true;
    return item.tipoElemento === filtroTipo;
  };

  const bateBusca = (item) => {
    if (!termoBusca) return true;
    return (
      (item.titulo || "").toLowerCase().includes(termoBusca) ||
      (item.subtitulo || "").toLowerCase().includes(termoBusca) ||
      (item.categoria || "").toLowerCase().includes(termoBusca) ||
      (item.descricao || "").toLowerCase().includes(termoBusca) ||
      (item.gatilho || "").toLowerCase().includes(termoBusca)
    );
  };

  const bateElemento = (item) => bateTipo(item) && bateBusca(item);

  const filtrarPacote = (pacote) => {
    const elementosFiltrados = pacote.elementos.filter(bateElemento);
    if (!termoBusca && filtroTipo === "todos") return pacote;

    const batePacoteTexto =
      termoBusca &&
      ((pacote.titulo || "").toLowerCase().includes(termoBusca) ||
        (pacote.categoria || "").toLowerCase().includes(termoBusca) ||
        (pacote.descricao || "").toLowerCase().includes(termoBusca));

    if (elementosFiltrados.length > 0) {
      return { ...pacote, elementos: elementosFiltrados };
    }
    if (batePacoteTexto && filtroTipo === "todos") {
      return pacote;
    }
    return null;
  };

  const pacotesReais = pacotesNarrativos
    .filter(mesmaCampanha)
    .filter((p) => p.elementos.length > 1);

  const elementosUnitariosCatalogo = pacotesNarrativos
    .filter(mesmaCampanha)
    .filter((p) => p.elementos.length === 1)
    .flatMap((p) =>
      p.elementos.map((el) => ({ pacoteId: p.id, elemento: el }))
    );

  // ABA 1: TODOS (Catálogo / Game Pass)
  const pacotesCompletosSuperior = pacotesReais
    .filter((p) => p.elementos.every((el) => el.ativo))
    .map(filtrarPacote)
    .filter(Boolean);

  const cardsParciaisSuperior = [
    ...pacotesReais
      .filter(
        (p) =>
          p.elementos.some((el) => el.ativo) &&
          !p.elementos.every((el) => el.ativo)
      )
      .flatMap((p) =>
        p.elementos
          .filter((el) => el.ativo && bateElemento(el))
          .map((el) => ({ pacoteId: p.id, elemento: el }))
      ),
    ...elementosUnitariosCatalogo.filter(
      ({ elemento }) => elemento.ativo && bateElemento(elemento)
    ),
  ];

  const temConjuntoAbertoTop = pacotesCompletosSuperior.some((pacote) =>
    Boolean(
      pacotesExpandidos[chaveSecao("top", pacote.id)] ||
        termoBusca ||
        filtroTipo !== "todos"
    )
  );

  const pacotesDisponiveisInferior = pacotesReais
    .filter((p) => p.elementos.some((el) => !el.ativo))
    .map(filtrarPacote)
    .filter(Boolean);

  const cardsUnitariosDisponiveis = elementosUnitariosCatalogo.filter(
    ({ elemento }) => !elemento.ativo && bateElemento(elemento)
  );

  const temConjuntoAbertoBottom = pacotesDisponiveisInferior.some((pacote) =>
    Boolean(
      pacotesExpandidos[chaveSecao("bottom", pacote.id)] ||
        termoBusca ||
        filtroTipo !== "todos"
    )
  );

  // ABA 2: EM CENA (Stand-by + Ativos na Crônica)
  const todosElementosAtivos = [
    ...pacotesNarrativos
      .filter(mesmaCampanha)
      .flatMap((pacote) =>
        pacote.elementos
          .filter((el) => el.ativo && bateElemento(el))
          .map((el) => ({ pacoteId: pacote.id, elemento: el, isAdicionado: false }))
      ),
    ...elementosAdicionados
      .filter(mesmaCampanha)
      .filter((el) => el.ativo && bateElemento(el))
      .map((el) => ({ pacoteId: null, elemento: el, isAdicionado: true })),
  ];

  const elementosStandBy = todosElementosAtivos.filter(
    ({ elemento }) => Boolean(elemento.standBy)
  );

  const elementosNaCena = todosElementosAtivos.filter(
    ({ elemento }) => !elemento.standBy
  );

  // ABA 3: ADICIONADOS
  const todosAdicionadosFiltrados = elementosAdicionados
    .filter(mesmaCampanha)
    .filter(bateElemento);

  const memoriaTotalAdicionados = todosAdicionadosFiltrados.reduce(
    (acc, item) => acc + calcularTamanhoBytes(item),
    0
  );

  function renderCardElemento(
    elemento,
    pacoteId = null,
    {
      alinhadoComConjunto = false,
      mostrarMemoria = false,
      isAdicionado = false,
      modoStandBy = false,
    } = {}
  ) {
    const memoriaBytes = calcularTamanhoBytes(elemento);

    return (
      <div
        key={elemento.id}
        className={`${styles.cardLivro} ${
          alinhadoComConjunto ? styles.cardAvulsoAlinhado : ""
        }`}
      >
        <div className={styles.capaLivroContainer}>
          <div className={styles.backgroundRunaVisual} />
          {renderIconeTipo(
            elemento.tipoElemento,
            40,
            styles.imagemCapaIcone
          )}
          <div className={styles.overlayCapa}>
            <span className={styles.badgeCategoriaCapa}>
              {rotuloTipo(elemento.tipoElemento)} • {elemento.categoria}
            </span>
            {elemento.standBy && (
              <span className={styles.badgeStandByCapa}>Stand-by</span>
            )}
          </div>
        </div>

        <div className={styles.livroInfoCorpo}>
          <div className={styles.livroMetaHeader}>
            <span className={styles.livroVersao}>{elemento.subtitulo}</span>
            <span className={styles.badgeDestaque}>{elemento.destaque}</span>
          </div>

          <h4 className={styles.tituloCardPadronizado}>{elemento.titulo}</h4>
          <p className={styles.descricaoLivroShort}>{elemento.descricao}</p>

          {elemento.gatilho && (
            <div className={styles.linhaGatilhoCard} title={elemento.gatilho}>
              <Zap size={12} />
              <span>{elemento.gatilho}</span>
            </div>
          )}

          {mostrarMemoria && (
            <div className={styles.rodapeMemoria}>
              <HardDrive size={13} />
              <span>Memória: {formatarMemoriaBytes(memoriaBytes)}</span>
            </div>
          )}

          <div className={styles.botoesContainerAcao}>
            <button
              type="button"
              className={styles.btnAbrirLivro}
              onClick={() => setItemAberto(elemento)}
            >
              Detalhes
            </button>

            {modoStandBy ? (
              <button
                type="button"
                className={styles.btnInstalarLivro}
                onClick={() => trazerParaCena(elemento.id, isAdicionado)}
                title="Trazer para a cena ativa"
              >
                <Send size={13} /> Entrar em Cena
              </button>
            ) : elemento.ativo ? (
              <div className={styles.grupoAcoesSecundarias}>
                <button
                  type="button"
                  className={styles.btnIconeStandBy}
                  onClick={() => colocarEmStandBy(elemento.id, isAdicionado)}
                  title="Colocar em Stand-by"
                >
                  <Clock size={13} />
                </button>
                <button
                  type="button"
                  className={styles.btnInstalarLivro}
                  onClick={() => arquivarElemento(elemento.id, isAdicionado)}
                >
                  <Archive size={13} /> Reservar
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={styles.btnInstalarLivro}
                onClick={() => colocarEmStandBy(elemento.id, isAdicionado)}
              >
                <Clock size={13} /> Preparar
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  function renderPacoteCuboOuRetangulo(
    pacote,
    secao,
    { alinhadoComConjunto = false } = {}
  ) {
    const totalElementos = pacote.elementos.length;
    const qtdAtivos = pacote.elementos.filter((el) => el.ativo).length;
    const pacoteCompletoAtivo =
      totalElementos > 0 && qtdAtivos === totalElementos;
    const expandido = Boolean(
      pacotesExpandidos[chaveSecao(secao, pacote.id)] ||
        termoBusca ||
        filtroTipo !== "todos"
    );
    const cartasAmostra = pacote.elementos.slice(0, 3);

    if (expandido) {
      return (
        <div key={pacote.id} className={styles.pacoteRetanguloExpandido}>
          <div className={styles.cabecalhoRetangulo}>
            <div>
              <div className={styles.pastaLinhaTopo}>
                <span className={styles.badgeCategoriaCapa}>
                  {pacote.categoria}
                </span>
                <span className={styles.contadorPasta}>
                  {qtdAtivos}/{totalElementos} na mesa
                </span>
              </div>
              <p>{pacote.descricao}</p>
            </div>

            <div className={styles.pastaAcoes}>
              {!pacoteCompletoAtivo && (
                <button
                  type="button"
                  className={styles.btnBaixarPacote}
                  onClick={() => prepararPacoteInteiro(secao, pacote.id)}
                >
                  <PackageCheck size={15} /> Preparar Arco ({totalElementos})
                </button>
              )}
              {pacoteCompletoAtivo && (
                <span className={styles.tagPacoteCompleto}>
                  Arco Preparado
                </span>
              )}
              {!termoBusca && filtroTipo === "todos" && (
                <button
                  type="button"
                  className={styles.btnRecolherCubo}
                  onClick={() => alternarPacote(secao, pacote.id)}
                  title="Compactar"
                >
                  <Minimize2 size={14} />
                </button>
              )}
            </div>
          </div>

          <div className={styles.gridLivrosExpandido}>
            {pacote.elementos.map((el) => renderCardElemento(el, pacote.id))}
          </div>
        </div>
      );
    }

    return (
      <div
        key={pacote.id}
        className={`${styles.cuboPacote} ${
          alinhadoComConjunto ? styles.cardAvulsoAlinhado : ""
        }`}
        onClick={() => alternarPacote(secao, pacote.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            alternarPacote(secao, pacote.id);
          }
        }}
        title="Clique para abrir o arco narrativo e ver os elementos"
      >
        <div className={styles.topoCubo}>
          <span className={styles.badgeCategoriaCapa}>{pacote.categoria}</span>
          <span className={styles.contadorPasta}>
            {qtdAtivos}/{totalElementos}
          </span>
        </div>

        <div className={styles.lequeVisual}>
          {cartasAmostra[1] && (
            <div className={`${styles.cartaLeque} ${styles.cartaEsquerda}`}>
              {renderIconeTipo(
                cartasAmostra[1].tipoElemento,
                18,
                styles.iconeCartaLeque
              )}
              <span className={styles.tituloCartaLeque}>
                {cartasAmostra[1].titulo}
              </span>
            </div>
          )}

          {cartasAmostra[2] && (
            <div className={`${styles.cartaLeque} ${styles.cartaDireita}`}>
              {renderIconeTipo(
                cartasAmostra[2].tipoElemento,
                18,
                styles.iconeCartaLeque
              )}
              <span className={styles.tituloCartaLeque}>
                {cartasAmostra[2].titulo}
              </span>
            </div>
          )}

          <div className={`${styles.cartaLeque} ${styles.cartaCentro}`}>
            {renderIconeTipo(
              cartasAmostra[0]?.tipoElemento,
              24,
              styles.iconeCartaLeque
            )}
            <strong className={styles.tituloCartaLeque}>
              {cartasAmostra[0]?.titulo || pacote.titulo}
            </strong>
            <span className={styles.seloQtdCartas}>
              <Layers size={12} /> {totalElementos} itens
            </span>
          </div>
        </div>

        <div className={styles.rodapeCubo}>
          <h4>{pacote.titulo}</h4>
          <p className={styles.descricaoLivroShort}>{pacote.descricao}</p>

          {!pacoteCompletoAtivo && (
            <button
              type="button"
              className={styles.btnBaixarPacoteCubo}
              onClick={(e) => {
                e.stopPropagation();
                prepararPacoteInteiro(secao, pacote.id);
              }}
            >
              <PackageCheck size={14} /> Preparar Arco ({totalElementos})
            </button>
          )}
        </div>
      </div>
    );
  }

  const temItensSuperiorTodos =
    pacotesCompletosSuperior.length > 0 || cardsParciaisSuperior.length > 0;

  const temItensInferiorTodos =
    pacotesDisponiveisInferior.length > 0 ||
    cardsUnitariosDisponiveis.length > 0;

  return (
    <div className={styles.containerGeral}>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".json,.txt,.pdf"
        onChange={handleImportarDocumento}
      />

      <div className={styles.headerMenu}>
        <div className={styles.abasPrincipais}>
          <button
            type="button"
            className={`${styles.btnAbaPrincipal} ${
              abaAtiva === "todos" ? styles.abaPrincipalAtiva : ""
            }`}
            onClick={() => {
              setAbaAtiva("todos");
              setBusca("");
            }}
          >
            <Sparkles size={16} /> Todos
          </button>
          <button
            type="button"
            className={`${styles.btnAbaPrincipal} ${
              abaAtiva === "em_cena" ? styles.abaPrincipalAtiva : ""
            }`}
            onClick={() => {
              setAbaAtiva("em_cena");
              setBusca("");
            }}
          >
            <CheckCircle size={16} /> Em Cena
          </button>
          <button
            type="button"
            className={`${styles.btnAbaPrincipal} ${
              abaAtiva === "adicionados" ? styles.abaPrincipalAtiva : ""
            }`}
            onClick={() => {
              setAbaAtiva("adicionados");
              setBusca("");
            }}
          >
            <PlusCircle size={16} /> Adicionados
          </button>
        </div>

        <div className={styles.controlesDireitaHeader}>
          <div className={styles.filtroTipoGrupo}>
            {[
              { id: "todos", label: "Tudo" },
              { id: "pnj", label: "PNJs" },
              { id: "encontro", label: "Encontros" },
              { id: "evento", label: "Eventos" },
            ].map((opcao) => (
              <button
                key={opcao.id}
                type="button"
                className={`${styles.btnFiltroTipo} ${
                  filtroTipo === opcao.id ? styles.btnFiltroTipoAtivo : ""
                }`}
                onClick={() => setFiltroTipo(opcao.id)}
              >
                {opcao.label}
              </button>
            ))}
          </div>

          <div className={styles.buscaWrapper}>
            <Search size={18} className={styles.buscaIcon} />
            <input
              type="text"
              placeholder="Buscar PNJ, cena ou gatilho..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className={styles.painelRolavel}>
        {/* ABA 1: TODOS (CATÁLOGO / GAME PASS) */}
        {abaAtiva === "todos" && (
          <div className={styles.secaoLayout}>
            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>NA CRÔNICA & PARCIALMENTE PREPARADOS</h3>
                  <p>
                    Arcos completos como conjunto e cards avulsos dos elementos
                    já preparados de arcos parciais
                  </p>
                </div>
              </div>

              {temItensSuperiorTodos ? (
                <div className={styles.gridCubos}>
                  {pacotesCompletosSuperior.map((pacote) =>
                    renderPacoteCuboOuRetangulo(pacote, "top", {
                      alinhadoComConjunto: temConjuntoAbertoTop,
                    })
                  )}
                  {cardsParciaisSuperior.map(({ pacoteId, elemento }) =>
                    renderCardElemento(elemento, pacoteId, {
                      alinhadoComConjunto: temConjuntoAbertoTop,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Nenhum arco completo ou elemento preparado nesta campanha.
                  </span>
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>BANCO DE ARCOS E ELEMENTOS (PACOTE INTEIRO OU UM A UM)</h3>
                  <p>
                    Prepare um arco inteiro ou abra o cubo para selecionar cada
                    PNJ, encontro ou evento individualmente
                  </p>
                </div>
              </div>

              {temItensInferiorTodos ? (
                <div className={styles.gridCubos}>
                  {pacotesDisponiveisInferior.map((pacote) =>
                    renderPacoteCuboOuRetangulo(pacote, "bottom", {
                      alinhadoComConjunto: temConjuntoAbertoBottom,
                    })
                  )}
                  {cardsUnitariosDisponiveis.map(({ pacoteId, elemento }) =>
                    renderCardElemento(elemento, pacoteId, {
                      alinhadoComConjunto: temConjuntoAbertoBottom,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <AlertTriangle size={18} />
                  <span>
                    Nenhum elemento disponível na reserva com o filtro atual.
                  </span>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ABA 2: EM CENA (STAND-BY + ATIVOS NA SESSÃO) */}
        {abaAtiva === "em_cena" && (
          <div className={styles.secaoLayout}>
            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>MESA EM STAND-BY — GATILHOS ENGATILHADOS</h3>
                  <p>
                    PNJs, encontros e eventos prontos para disparar na próxima
                    virada da sessão
                  </p>
                </div>
                <span className={styles.badgeStandByContador}>
                  <Clock size={14} /> {elementosStandBy.length} em stand-by
                </span>
              </div>

              {elementosStandBy.length > 0 ? (
                <div className={styles.gridLivros}>
                  {elementosStandBy.map(
                    ({ pacoteId, elemento, isAdicionado }) =>
                      renderCardElemento(elemento, pacoteId, {
                        isAdicionado,
                        modoStandBy: true,
                      })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <Clock size={18} />
                  <span>
                    Nenhum elemento em stand-by no momento. Use o botão de
                    relógio nos cards ativos para deixar algo engatilhado.
                  </span>
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>ATIVOS NA CENA ATUAL</h3>
                  <p>
                    Elementos já em jogo nesta campanha, com acesso rápido aos
                    gatilhos e detalhes
                  </p>
                </div>
              </div>

              {elementosNaCena.length > 0 ? (
                <div className={styles.gridLivros}>
                  {elementosNaCena.map(
                    ({ pacoteId, elemento, isAdicionado }) =>
                      renderCardElemento(elemento, pacoteId, {
                        isAdicionado,
                        modoStandBy: false,
                      })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Nenhum elemento ativo fora do stand-by para este filtro.
                  </span>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ABA 3: ADICIONADOS (IMPROVISOS & ARQUIVOS) */}
        {abaAtiva === "adicionados" && (
          <div className={styles.secaoLayout}>
            <div className={styles.subHeaderInterno}>
              <div>
                <h3>ELEMENTOS ADICIONADOS & IMPROVISOS</h3>
                <p>
                  Cards avulsos criados ou importados para a mesa, sem
                  agrupamento em arco
                </p>
              </div>

              <div className={styles.acoesExternos}>
                <span className={styles.badgeMemoriaTotal}>
                  <HardDrive size={14} /> Total:{" "}
                  {formatarMemoriaBytes(memoriaTotalAdicionados)}
                </span>
                <button
                  type="button"
                  className={styles.btnImportar}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud size={16} /> Improvisar Elemento (.json/.txt)
                </button>
              </div>
            </div>

            {todosAdicionadosFiltrados.length > 0 ? (
              <div className={styles.gridLivros}>
                {todosAdicionadosFiltrados.map((elemento) =>
                  renderCardElemento(elemento, null, {
                    mostrarMemoria: true,
                    isAdicionado: true,
                  })
                )}
              </div>
            ) : (
              <div className={styles.caixaAlertaLeitura}>
                <ShieldAlert size={18} />
                <span>
                  Nenhum elemento improvisado ou importado nesta campanha.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}