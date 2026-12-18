import { useState, useRef } from "react";
import {
  Search,
  Shield,
  Swords,
  DownloadCloud,
  CheckCircle,
  ChevronLeft,
  Skull,
  Eye,
  PlusCircle,
  UploadCloud,
  ShieldAlert,
  PackageCheck,
  Layers,
  Minimize2,
  HardDrive,
} from "lucide-react";
import styles from "./styles.Bestiario.module.css";
import { useCampanha } from "../../../Routes/CampanhaContext";

function formatarMemoriaBytes(bytes = 0) {
  const valor = Number(bytes) || 0;
  if (valor < 1024) return `${valor} B`;
  if (valor < 1024 * 1024) return `${(valor / 1024).toFixed(1)} KB`;
  return `${(valor / (1024 * 1024)).toFixed(2)} MB`;
}

function calcularTamanhoCriaturaBytes(criatura) {
  if (typeof criatura?.tamanhoBytes === "number" && criatura.tamanhoBytes > 0) {
    return criatura.tamanhoBytes;
  }
  return new Blob([JSON.stringify(criatura || {})]).size;
}

export default function Bestiario() {
  const { campanhaId, campanhaAtiva } = useCampanha();

  const [abaAtiva, setAbaAtiva] = useState("instalados");
  const [busca, setBusca] = useState("");
  const [criaturaAberta, setCriaturaAberta] = useState(null);
  const [pacotesExpandidos, setPacotesExpandidos] = useState({});

  const fileInputRef = useRef(null);

  const [pacotesCriaturas, setPacotesCriaturas] = useState([
    {
      id: "pacote-flagelos-draconicos",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: FÚRIA DRACÔNICA",
      categoria: "Dragões / Fogo",
      descricao:
        "Grandes répteis anciões, sentinelas forjadas e encontros de alto ND.",
      criaturas: [
        {
          id: "monstro-1",
          titulo: "DRAGÃO VERMELHO ANCIÃO",
          nd: "ND 20",
          categoria: "Monstro (Fogo)",
          descricao:
            "Uma força colossal da natureza capaz de reduzir reinos inteiros a cinzas com um único sopro de chamas.",
          pv: "680 PV",
          instalado: true,
          externo: false,
          tipo: "Dragão",
          defesa: "42",
          iniciativa: "+18",
          deslocamento: "12m, voo 24m",
          sentidos: "Percepção às cegas 18m, Visão no escuro",
          fichaCompleta:
            "Ações:\n• Mordida: +35 para acertar (4d10+15 de dano perfurante mais 2d6 de fogo).\n• Sopro de Chamas (Recarga 5-6): Cone de 18m. Causa 18d10 de dano de fogo (Reflexos CD 38 reduz metade).\n\nHabilidades Passivas:\n• Imunidade a Fogo e Sono.\n• Presença Aterradora: Vontade CD 35 ou fica Apavorado por 1 minuto.",
        },
        {
          id: "monstro-2",
          titulo: "GOLEM DE FERRO",
          nd: "ND 10",
          categoria: "Construto",
          descricao:
            "Uma sentinela implacável forjada em metal puro, imune à maioria das magias e armas convencionais.",
          pv: "210 PV",
          instalado: true,
          externo: false,
          tipo: "Construto",
          defesa: "30",
          iniciativa: "+2",
          deslocamento: "9m",
          sentidos: "Visão no escuro 18m, Percepção passiva 10",
          fichaCompleta:
            "Ações:\n• Ataque Duplo de Pancada: +22 para acertar (3d8+8 de dano de esmagamento).\n• Sopro de Gás Venenoso (Recarga 6): Nuvem de 5m ao redor do Golem. Causa 10d6 de dano de veneno.\n\nHabilidades Passivas:\n• Imunidade a Magia: Imune a qualquer feitiço que permita resistência à magia.\n• Absorção de Fogo: Dano de fogo cura o Golem em vez de machucar.",
        },
      ],
    },
    {
      id: "pacote-abissais-tenebra",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: HORRORES DE TENEBRA",
      categoria: "Aberrações",
      descricao:
        "Entidades psíquicas e caçadores das sombras para campanhas sombrias.",
      criaturas: [
        {
          id: "monstro-3",
          titulo: "DEVORADOR DE MENTES",
          nd: "ND 7",
          categoria: "Aberração",
          descricao:
            "Um predador psíquico que habita as profundezas, alimentando-se da sanidade e do cérebro de humanoides.",
          pv: "95 PV",
          instalado: false,
          externo: false,
          tipo: "Aberração",
          defesa: "22",
          iniciativa: "+12",
          deslocamento: "9m",
          sentidos: "Visão no escuro 36m",
          fichaCompleta:
            "Ações:\n• Tentáculos: +10 para acertar (2d6+4 de dano psíquico + Agarrado).\n• Extrair Cérebro: Contra alvo agarrado incapacitado. Causa 10d10 de dano perfurante. Se reduzir a 0 PV, devora o cérebro matando instantaneamente.\n\nHabilidades Passivas:\n• Explosão Psíquica (Mente): Cone de 15m. Alvos devem passar em Vontade CD 20 ou ficam Atordoados por 1 minuto.",
        },
        {
          id: "monstro-4",
          titulo: "ESPECTRO DA CRIPTA",
          nd: "ND 8",
          categoria: "Morto-Vivo",
          descricao:
            "Eco espectral que drena vitalidade e atravessa paredes em ruínas antigas.",
          pv: "130 PV",
          instalado: false,
          externo: false,
          tipo: "Morto-Vivo",
          defesa: "25",
          iniciativa: "+11",
          deslocamento: "Voo 12m",
          sentidos: "Visão no escuro 18m",
          fichaCompleta:
            "Ações:\n• Toque Drenador: +14 para acertar (3d8+5 de dano necrótico e reduz PV máximos até descanso).\n\nHabilidades Passivas:\n• Incorpóreo: Resistência a dano não mágico e atravessa obstáculos sólidos.",
        },
      ],
    },
    {
      id: "pacote-fera-solitaria",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: CAÇADOR ISOLADO",
      categoria: "Fera",
      descricao: "Ameaça única de emboscada em trilhas e ruínas.",
      criaturas: [
        {
          id: "monstro-5",
          titulo: "LOBO DAS CINZAS",
          nd: "ND 4",
          categoria: "Fera",
          descricao:
            "Predador ágil de pelagem acinzentada adaptado a terrenos vulcânicos.",
          pv: "72 PV",
          instalado: false,
          externo: false,
          tipo: "Fera",
          defesa: "19",
          iniciativa: "+8",
          deslocamento: "15m",
          sentidos: "Faro aguçado, Visão na penumbra",
          fichaCompleta:
            "Ações:\n• Mordida: +11 para acertar (2d6+5 de dano perfurante; alvo fica Caído se falhar em Atletismo).",
        },
      ],
    },
  ]);

  const [criaturasAvulsas, setCriaturasAvulsas] = useState([
    {
      id: "monstro-externo-1",
      campanhaId: campanhaId ?? null,
      titulo: "MUTANTE DA TORMENTA HOMEBREW",
      nd: "ND 15",
      categoria: "Lefeudo",
      descricao:
        "Criatura aberrante importada de um arquivo customizado da comunidade. Deforma a realidade ao redor.",
      pv: "410 PV",
      instalado: true,
      externo: true,
      tipo: "Demônio / Externo",
      defesa: "36",
      iniciativa: "+14",
      deslocamento: "15m",
      sentidos: "Percepção às cegas 30m",
      fichaCompleta:
        "Ameaça carregada via suplemento externo da comunidade.\n\nAções:\n• Garras de Matéria Vermelha: +28 para acertar (2d12+12 de dano de corte que ignora RD).\n\nHabilidades Passivas:\n• Aura de Insanidade: Criaturas que iniciam o turno a até 9m devem passar em Vontade (CD 25) ou sofrem 1d6 de dano de Sanidade.",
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

  function handleInstalarCriaturaDePacote(pacoteId, criaturaId) {
    setPacotesCriaturas((prev) =>
      prev.map((pacote) => {
        if (pacote.id !== pacoteId) return pacote;
        return {
          ...pacote,
          criaturas: pacote.criaturas.map((c) =>
            c.id === criaturaId ? { ...c, instalado: true } : c
          ),
        };
      })
    );
  }

  function handleBaixarPacoteInteiro(secao, pacoteId) {
    setPacotesCriaturas((prev) =>
      prev.map((pacote) => {
        if (pacote.id !== pacoteId) return pacote;
        return {
          ...pacote,
          criaturas: pacote.criaturas.map((c) => ({ ...c, instalado: true })),
        };
      })
    );
    setPacotesExpandidos((prev) => ({
      ...prev,
      [chaveSecao(secao, pacoteId)]: true,
    }));
  }

  function handleImportarCriatura(event) {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;

    const novaCriatura = {
      id: `monstro-externa-${Date.now()}`,
      campanhaId: campanhaId ?? null,
      titulo: arquivo.name.replace(/\.[^/.]+$/, "").toUpperCase(),
      nd: "ND ?",
      categoria: "Homebrew",
      descricao:
        "Dados biológicos e bloco de estatísticas importados com sucesso de fonte externa.",
      pv: "Variável",
      instalado: true,
      externo: true,
      tamanhoBytes: arquivo.size,
      tipo: "Customizado",
      defesa: "Consultar",
      iniciativa: "Consultar",
      deslocamento: "Consultar",
      sentidos: "Especificado no arquivo",
      fichaCompleta: `Arquivo original catalogado: ${arquivo.name}. Esta ficha customizada foi indexada e as ações/habilidades estão salvas para o combate.`,
    };

    setCriaturasAvulsas((prev) => [novaCriatura, ...prev]);
    event.target.value = "";
  }

  if (criaturaAberta) {
    return (
      <div className={styles.containerGeral}>
        <div className={styles.telaLeituraWiki}>
          <div className={styles.headerLeitura}>
            <button
              type="button"
              className={styles.btnVoltar}
              onClick={() => setCriaturaAberta(null)}
            >
              <ChevronLeft size={16} /> Fechar Bestiário
            </button>
            <div className={styles.tagGrupo}>
              <span className={styles.tagCampanhaLeitura}>
                {criaturaAberta.categoria}
              </span>
              <span className={styles.tagPapelLeitura}>{criaturaAberta.nd}</span>
              <span className={styles.tagPvLeitura}>{criaturaAberta.pv}</span>
              {criaturaAberta.externo && (
                <span className={styles.tagExternoLeitura}>Homebrew</span>
              )}
            </div>
          </div>

          <div className={styles.corpoLeitura}>
            <div className={styles.layoutLeituraLivro}>
              <div className={styles.fichaTecnicaMagia}>
                <div className={styles.runaIconWrapper}>
                  <Skull size={48} className={styles.runaIconVisual} />
                </div>
                <div className={styles.atributosGrid}>
                  <div>
                    <strong>Tipo:</strong>
                    <p>{criaturaAberta.tipo}</p>
                  </div>
                  <div>
                    <strong>Defesa:</strong>
                    <p>{criaturaAberta.defesa}</p>
                  </div>
                  <div>
                    <strong>Iniciativa:</strong>
                    <p>{criaturaAberta.iniciativa}</p>
                  </div>
                  <div>
                    <strong>Deslocamento:</strong>
                    <p>{criaturaAberta.deslocamento}</p>
                  </div>
                  <div>
                    <strong>Sentidos:</strong>
                    <p>{criaturaAberta.sentidos}</p>
                  </div>
                  <div>
                    <strong>Origem:</strong>
                    <p>{campanhaAtiva?.nome || "Geral"}</p>
                  </div>
                </div>
              </div>

              <div className={styles.textoLeituraWrapper}>
                <div className={styles.tituloAlinhamento}>
                  <Swords size={28} className={styles.iconSelo} />
                  <h1 className={styles.tituloArtigoNpc}>
                    {criaturaAberta.titulo}
                  </h1>
                </div>
                <div className={styles.divisorEstilizado} />
                <p className={styles.textoLoreNpc}>
                  {criaturaAberta.fichaCompleta}
                </p>

                <div className={styles.caixaAlertaLeitura}>
                  <Shield size={18} />
                  <span>
                    Todos os modificadores de ataque e testes de resistência desta
                    criatura estão integrados ao rolar de dados rápido.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.rodapeProtegido}>
            <span>
              O Bestiário segue as diretrizes de balanceamento de encontros para a
              mesa ativa{campanhaAtiva?.nome ? ` (${campanhaAtiva.nome})` : ""}.
            </span>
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

  const bateCriatura = (c) => {
    if (!termoBusca) return true;
    return (
      (c.titulo || "").toLowerCase().includes(termoBusca) ||
      (c.categoria || "").toLowerCase().includes(termoBusca) ||
      (c.nd || "").toLowerCase().includes(termoBusca) ||
      (c.descricao || "").toLowerCase().includes(termoBusca)
    );
  };

  const filtrarPacote = (pacote) => {
    if (!termoBusca) return pacote;
    const bateTituloPacote =
      (pacote.titulo || "").toLowerCase().includes(termoBusca) ||
      (pacote.categoria || "").toLowerCase().includes(termoBusca) ||
      (pacote.descricao || "").toLowerCase().includes(termoBusca);

    const criaturasFiltradas = pacote.criaturas.filter(bateCriatura);
    if (bateTituloPacote) return pacote;
    if (criaturasFiltradas.length > 0) {
      return { ...pacote, criaturas: criaturasFiltradas };
    }
    return null;
  };

  const pacotesReais = pacotesCriaturas
    .filter(mesmaCampanha)
    .filter((p) => p.criaturas.length > 1);

  const criaturasUnitariasCatalogo = pacotesCriaturas
    .filter(mesmaCampanha)
    .filter((p) => p.criaturas.length === 1)
    .flatMap((p) =>
      p.criaturas.map((c) => ({
        pacoteId: p.id,
        criatura: c,
      }))
    );

  const criaturasInstaladasSistema = pacotesCriaturas
    .filter(mesmaCampanha)
    .flatMap((pacote) =>
      pacote.criaturas
        .filter((c) => c.instalado && bateCriatura(c))
        .map((c) => ({ pacoteId: pacote.id, criatura: c }))
    );

  const criaturasAvulsasInstaladas = criaturasAvulsas
    .filter(mesmaCampanha)
    .filter((c) => c.instalado && bateCriatura(c));

  const pacotesCompletosSuperior = pacotesReais
    .filter((p) => p.criaturas.every((c) => c.instalado))
    .map(filtrarPacote)
    .filter(Boolean);

  const cardsParciaisSuperior = [
    ...pacotesReais
      .filter(
        (p) =>
          p.criaturas.some((c) => c.instalado) &&
          !p.criaturas.every((c) => c.instalado)
      )
      .flatMap((p) =>
        p.criaturas
          .filter((c) => c.instalado && bateCriatura(c))
          .map((c) => ({ pacoteId: p.id, criatura: c }))
      ),
    ...criaturasUnitariasCatalogo.filter(
      ({ criatura }) => criatura.instalado && bateCriatura(criatura)
    ),
  ];

  const temConjuntoAbertoTop = pacotesCompletosSuperior.some((pacote) =>
    Boolean(pacotesExpandidos[chaveSecao("top", pacote.id)] || termoBusca)
  );

  const todosDisponiveis = pacotesReais
    .filter((p) => p.criaturas.some((c) => !c.instalado))
    .map(filtrarPacote)
    .filter(Boolean);

  const cardsUnitariosDisponiveis = criaturasUnitariasCatalogo.filter(
    ({ criatura }) => !criatura.instalado && bateCriatura(criatura)
  );

  const temConjuntoAbertoBottom = todosDisponiveis.some((pacote) =>
    Boolean(pacotesExpandidos[chaveSecao("bottom", pacote.id)] || termoBusca)
  );

  const todasCriaturasAvulsas = criaturasAvulsas
    .filter(mesmaCampanha)
    .filter(bateCriatura);

  const memoriaTotalAvulsas = todasCriaturasAvulsas.reduce(
    (acc, item) => acc + calcularTamanhoCriaturaBytes(item),
    0
  );

  function renderCardCriaturaSolta(
    criatura,
    pacoteId = null,
    { alinhadoComConjunto = false, mostrarMemoria = false } = {}
  ) {
    const memoriaBytes = calcularTamanhoCriaturaBytes(criatura);

    return (
      <div
        key={criatura.id}
        className={`${styles.cardLivro} ${
          alinhadoComConjunto ? styles.cardAvulsoAlinhado : ""
        }`}
      >
        <div className={styles.capaLivroContainer}>
          <div className={styles.backgroundRunaVisual} />
          <Skull className={styles.imagemCapaIcone} size={40} />
          <div className={styles.overlayCapa}>
            <span className={styles.badgeCategoriaCapa}>{criatura.categoria}</span>
          </div>
        </div>

        <div className={styles.livroInfoCorpo}>
          <div className={styles.livroMetaHeader}>
            <span className={styles.livroVersao}>{criatura.nd}</span>
            <span className={styles.badgeMana}>{criatura.pv}</span>
          </div>

          <h4 className={styles.tituloCardPadronizado}>{criatura.titulo}</h4>
          <p className={styles.descricaoLivroShort}>{criatura.descricao}</p>

          {mostrarMemoria && (
            <div className={styles.rodapeMemoria}>
              <HardDrive size={13} />
              <span>Memória: {formatarMemoriaBytes(memoriaBytes)}</span>
            </div>
          )}

          {criatura.instalado ? (
            <button
              type="button"
              className={styles.btnAbrirLivro}
              onClick={() => setCriaturaAberta(criatura)}
            >
              <Swords size={14} /> Detalhar Monstro
            </button>
          ) : (
            <button
              type="button"
              className={styles.btnInstalarLivro}
              onClick={() =>
                pacoteId &&
                handleInstalarCriaturaDePacote(pacoteId, criatura.id)
              }
            >
              <DownloadCloud size={14} /> Sintonizar Ameaça
            </button>
          )}
        </div>
      </div>
    );
  }

  function renderPacoteCuboOuRetangulo(
    pacote,
    secao,
    { alinhadoComConjunto = false } = {}
  ) {
    const totalCriaturas = pacote.criaturas.length;
    const qtdInstaladas = pacote.criaturas.filter((c) => c.instalado).length;
    const pacoteCompletoInstalado =
      totalCriaturas > 0 && qtdInstaladas === totalCriaturas;
    const expandido = Boolean(
      pacotesExpandidos[chaveSecao(secao, pacote.id)] || termoBusca
    );
    const cartasAmostra = pacote.criaturas.slice(0, 3);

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
                  {qtdInstaladas}/{totalCriaturas} ameaças
                </span>
              </div>
              <p>{pacote.descricao}</p>
            </div>

            <div className={styles.pastaAcoes}>
              {!pacoteCompletoInstalado && (
                <button
                  type="button"
                  className={styles.btnBaixarPacote}
                  onClick={() => handleBaixarPacoteInteiro(secao, pacote.id)}
                >
                  <PackageCheck size={15} /> Baixar Pacote ({totalCriaturas})
                </button>
              )}
              {pacoteCompletoInstalado && (
                <span className={styles.tagPacoteCompleto}>
                  Pacote Completo
                </span>
              )}
              {!termoBusca && (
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
            {pacote.criaturas.map((criatura) =>
              renderCardCriaturaSolta(criatura, pacote.id)
            )}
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
        title="Clique para abrir o pacote em retângulo e ver todas as ameaças"
      >
        <div className={styles.topoCubo}>
          <span className={styles.badgeCategoriaCapa}>{pacote.categoria}</span>
          <span className={styles.contadorPasta}>
            {qtdInstaladas}/{totalCriaturas}
          </span>
        </div>

        <div className={styles.lequeVisual}>
          {cartasAmostra[1] && (
            <div className={`${styles.cartaLeque} ${styles.cartaEsquerda}`}>
              <Skull size={20} className={styles.iconeCartaLeque} />
              <span className={styles.tituloCartaLeque}>
                {cartasAmostra[1].titulo}
              </span>
            </div>
          )}

          {cartasAmostra[2] && (
            <div className={`${styles.cartaLeque} ${styles.cartaDireita}`}>
              <Skull size={20} className={styles.iconeCartaLeque} />
              <span className={styles.tituloCartaLeque}>
                {cartasAmostra[2].titulo}
              </span>
            </div>
          )}

          <div className={`${styles.cartaLeque} ${styles.cartaCentro}`}>
            <Skull size={26} className={styles.iconeCartaLeque} />
            <strong className={styles.tituloCartaLeque}>
              {cartasAmostra[0]?.titulo || pacote.titulo}
            </strong>
            <span className={styles.seloQtdCartas}>
              <Layers size={12} /> {totalCriaturas} ameaças
            </span>
          </div>
        </div>

        <div className={styles.rodapeCubo}>
          <h4>{pacote.titulo}</h4>
          <p className={styles.descricaoLivroShort}>{pacote.descricao}</p>

          {!pacoteCompletoInstalado && (
            <button
              type="button"
              className={styles.btnBaixarPacoteCubo}
              onClick={(e) => {
                e.stopPropagation();
                handleBaixarPacoteInteiro(secao, pacote.id);
              }}
            >
              <PackageCheck size={14} /> Baixar Pacote ({totalCriaturas})
            </button>
          )}
        </div>
      </div>
    );
  }

  const temItensSuperiorTodos =
    pacotesCompletosSuperior.length > 0 || cardsParciaisSuperior.length > 0;

  const temItensInferiorTodos =
    todosDisponiveis.length > 0 || cardsUnitariosDisponiveis.length > 0;

  return (
    <div className={styles.containerGeral}>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".pdf,.json,.txt"
        onChange={handleImportarCriatura}
      />

      <div className={styles.headerMenu}>
        <div className={styles.abasPrincipais}>
          <button
            type="button"
            className={`${styles.btnAbaPrincipal} ${
              abaAtiva === "instalados" ? styles.abaPrincipalAtiva : ""
            }`}
            onClick={() => {
              setAbaAtiva("instalados");
              setBusca("");
            }}
          >
            <CheckCircle size={16} /> Criaturas Instaladas
          </button>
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
            <Eye size={16} /> Todas as Criaturas
          </button>
          <button
            type="button"
            className={`${styles.btnAbaPrincipal} ${
              abaAtiva === "externos" ? styles.abaPrincipalAtiva : ""
            }`}
            onClick={() => {
              setAbaAtiva("externos");
              setBusca("");
            }}
          >
            <PlusCircle size={16} /> Criaturas Adicionadas
          </button>
        </div>

        <div className={styles.buscaWrapper}>
          <Search size={18} className={styles.buscaIcon} />
          <input
            type="text"
            placeholder="Filtrar criatura, classe ou ND..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.painelRolavel}>
        {abaAtiva === "instalados" && (
          <div className={styles.secaoLayout}>
            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>DO SISTEMA — AMEAÇAS INSTALADAS</h3>
                  <p>
                    Monstros e NPCs do catálogo sintonizados para esta
                    campanha
                  </p>
                </div>
              </div>

              {criaturasInstaladasSistema.length > 0 ? (
                <div className={styles.gridLivros}>
                  {criaturasInstaladasSistema.map(({ pacoteId, criatura }) =>
                    renderCardCriaturaSolta(criatura, pacoteId)
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} style={{ color: "#ff6b7a" }} />
                  <span>
                    Nenhuma criatura do catálogo instalada nesta campanha.
                  </span>
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>DE FORA — HOMEBREWS ADICIONADOS</h3>
                  <p>
                    Ameaças customizadas adicionadas externamente para esta
                    campanha
                  </p>
                </div>
              </div>

              {criaturasAvulsasInstaladas.length > 0 ? (
                <div className={styles.gridLivros}>
                  {criaturasAvulsasInstaladas.map((criatura) =>
                    renderCardCriaturaSolta(criatura)
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} style={{ color: "#ff6b7a" }} />
                  <span>
                    Nenhuma criatura customizada adicionada nesta campanha.
                  </span>
                </div>
              )}
            </section>
          </div>
        )}

        {abaAtiva === "todos" && (
          <div className={styles.secaoLayout}>
            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>NO BESTIÁRIO & PARCIALMENTE SINTONIZADOS</h3>
                  <p>
                    Pacotes completos como conjunto e cards avulsos das
                    ameaças já instaladas de pacotes parciais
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
                  {cardsParciaisSuperior.map(({ pacoteId, criatura }) =>
                    renderCardCriaturaSolta(criatura, pacoteId, {
                      alinhadoComConjunto: temConjuntoAbertoTop,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} style={{ color: "#ff6b7a" }} />
                  <span>
                    Nenhum pacote completo ou ameaça sintonizada nesta
                    campanha até o momento.
                  </span>
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>PACOTES DISPONÍVEIS (PACOTE INTEIRO OU UMA A UMA)</h3>
                  <p>
                    Baixe o pacote inteiro ou abra o cubo para sintonizar cada
                    ameaça individualmente
                  </p>
                </div>
              </div>

              {temItensInferiorTodos ? (
                <div className={styles.gridCubos}>
                  {todosDisponiveis.map((pacote) =>
                    renderPacoteCuboOuRetangulo(pacote, "bottom", {
                      alinhadoComConjunto: temConjuntoAbertoBottom,
                    })
                  )}
                  {cardsUnitariosDisponiveis.map(({ pacoteId, criatura }) =>
                    renderCardCriaturaSolta(criatura, pacoteId, {
                      alinhadoComConjunto: temConjuntoAbertoBottom,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} style={{ color: "#ff6b7a" }} />
                  <span>
                    Todos os pacotes disponíveis já estão completos ou não há
                    correspondência na busca.
                  </span>
                </div>
              )}
            </section>
          </div>
        )}

        {abaAtiva === "externos" && (
          <div className={styles.secaoLayout}>
            <div className={styles.subHeaderInterno}>
              <div>
                <h3>CRIATURAS CUSTOMIZADAS (HOMEBREWS)</h3>
                <p>
                  Cards de ameaças avulsas exibidos individualmente, sem
                  agrupamento em pacote
                </p>
              </div>

              <div className={styles.acoesExternos}>
                <span className={styles.badgeMemoriaTotal}>
                  <HardDrive size={14} /> Total:{" "}
                  {formatarMemoriaBytes(memoriaTotalAvulsas)}
                </span>
                <button
                  type="button"
                  className={styles.btnImportar}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud size={16} /> Importar Bloco de Estatísticas
                  (.json/.pdf)
                </button>
              </div>
            </div>

            {todasCriaturasAvulsas.length > 0 ? (
              <div className={styles.gridLivros}>
                {todasCriaturasAvulsas.map((criatura) =>
                  renderCardCriaturaSolta(criatura, null, {
                    mostrarMemoria: true,
                  })
                )}
              </div>
            ) : (
              <div className={styles.caixaAlertaLeitura}>
                <ShieldAlert size={18} style={{ color: "#ff6b7a" }} />
                <span>
                  Nenhuma criatura customizada adicionada nesta campanha.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}