import { useState, useRef } from "react";
import {
  Search,
  Flame,
  Wand2,
  DownloadCloud,
  CheckCircle,
  ChevronLeft,
  Sparkles,
  Scroll,
  PlusCircle,
  UploadCloud,
  ShieldAlert,
  PackageCheck,
  Layers,
  Minimize2,
  HardDrive,
} from "lucide-react";
import styles from "./styles.CodexArcano.module.css";
import { useCampanha } from "../../../Routes/CampanhaContext";

function formatarMemoriaBytes(bytes = 0) {
  const valor = Number(bytes) || 0;
  if (valor < 1024) return `${valor} B`;
  if (valor < 1024 * 1024) return `${(valor / 1024).toFixed(1)} KB`;
  return `${(valor / (1024 * 1024)).toFixed(2)} MB`;
}

function calcularTamanhoMagiaBytes(magia) {
  if (typeof magia?.tamanhoBytes === "number" && magia.tamanhoBytes > 0) {
    return magia.tamanhoBytes;
  }
  return new Blob([JSON.stringify(magia || {})]).size;
}

export default function CodexArcano() {
  const { campanhaId, campanhaAtiva } = useCampanha();

  const [abaAtiva, setAbaAtiva] = useState("instalados");
  const [busca, setBusca] = useState("");
  const [magiaAberta, setMagiaAberta] = useState(null);
  const [pacotesExpandidos, setPacotesExpandidos] = useState({});

  const fileInputRef = useRef(null);

  const [pacotesMagias, setPacotesMagias] = useState([
    {
      id: "pacote-piromancia",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: CHAMA E CINZAS",
      categoria: "Evocação / Fogo",
      descricao:
        "Feitiços explosivos, barreiras térmicas e rituais de combustão.",
      magias: [
        {
          id: "magia-1",
          titulo: "BOLA DE FOGO",
          circulo: "2º Círculo",
          categoria: "Evocação",
          descricao:
            "Uma centelha que explode em uma violenta esfera de chamas, causando dano massivo em área.",
          pm: "3 PM",
          instalado: true,
          execucao: "Padrão",
          alcance: "Médio",
          alvo: "Esfera com 6m de raio",
          duracao: "Instantânea",
          resistencia: "Reflexos reduz metade",
          efeitoCompleto:
            "Você conjura uma esfera de fogo que explode no ponto escolhido. Todas as criaturas na área sofrem 6d6 de dano de fogo. Gastando +2 PM, você aumenta o dano em +2d6 chamas místicas.",
        },
        {
          id: "magia-2",
          titulo: "MURALHA DE BRASAS",
          circulo: "3º Círculo",
          categoria: "Evocação",
          descricao:
            "Ergue uma cortina de calor intenso que bloqueia linha de visão e queima quem atravessa.",
          pm: "5 PM",
          instalado: false,
          execucao: "Padrão",
          alcance: "Médio",
          alvo: "Linha de até 12m",
          duracao: "Cena",
          resistencia: "Reflexos evita",
          efeitoCompleto:
            "Uma barreira de chamas crepitantes surge no solo. Criaturas que cruzarem ou terminarem o turno adjacentes sofrem 4d6 de dano de fogo.",
        },
      ],
    },
    {
      id: "pacote-vitalidade",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: LUZ E VITALIDADE",
      categoria: "Necromancia / Cura",
      descricao:
        "Bênçãos, restauração rápida e canalização de energia positiva.",
      magias: [
        {
          id: "magia-3",
          titulo: "CURA RECOVERY",
          circulo: "1º Círculo",
          categoria: "Necromancia (Cura)",
          descricao:
            "Canais de energia positiva fluem pelas suas mãos, fechando feridas abertas instantaneamente.",
          pm: "1 PM",
          instalado: true,
          execucao: "Padrão",
          alcance: "Toque",
          alvo: "1 Criatura",
          duracao: "Instantânea",
          resistencia: "Nenhuma",
          efeitoCompleto:
            "A criatura tocada recupera 2d8+2 pontos de vida. Se usada contra mortos-vivos, causa dano de luz equivalente ao invés de curar. Aprimoramento (+2 PM): Cura todos os aliados adjacentes.",
        },
        {
          id: "magia-4",
          titulo: "AEGIS CELESTIAL",
          circulo: "2º Círculo",
          categoria: "Abjuração",
          descricao:
            "Envolve um aliado em runas douradas que absorvem impacto e reduzem fadiga.",
          pm: "3 PM",
          instalado: false,
          execucao: "Reação",
          alcance: "Curto",
          alvo: "1 Criatura",
          duracao: "Sustentada",
          resistencia: "Nenhuma",
          efeitoCompleto:
            "Concede redução de dano 5 e +2 em testes de resistência enquanto a conjuração for sustentada.",
        },
      ],
    },
    {
      id: "pacote-cronomancia",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: FENDAS DO TEMPO",
      categoria: "Transmutação",
      descricao:
        "Manipulação de turnos, deslocamento instantâneo e ecos temporais.",
      magias: [
        {
          id: "magia-5",
          titulo: "SALTO TEMPORAL",
          circulo: "3º Círculo",
          categoria: "Transmutação",
          descricao:
            "Dobre as linhas do espaço-tempo para piscar pelo campo de batalha sem sofrer retaliações.",
          pm: "5 PM",
          instalado: false,
          execucao: "Movimento",
          alcance: "Curto",
          alvo: "Você mesmo",
          duracao: "Instantânea",
          resistencia: "Nenhuma",
          efeitoCompleto:
            "Você se teleporta instantaneamente para um local desocupado que consiga enxergar. Não provoca ataques de oportunidade. Aprimoramento (+3 PM): Deixa uma cópia ilusória temporal no local de origem por 1 rodada.",
        },
      ],
    },
  ]);

  const [magiasAvulsas, setMagiasAvulsas] = useState([
    {
      id: "avulsa-1",
      campanhaId: campanhaId ?? null,
      titulo: "CENTELHA ASTRAL",
      circulo: "1º Círculo",
      categoria: "Avulsa",
      descricao:
        "Projétil de energia estelar avulso adicionado diretamente ao grimório.",
      pm: "2 PM",
      instalado: true,
      avulsa: true,
      execucao: "Padrão",
      alcance: "Médio",
      alvo: "1 Criatura",
      duracao: "Instantânea",
      resistencia: "Nenhuma",
      efeitoCompleto:
        "Dispara uma faísca estelar que causa 2d8 de dano místico e revela criaturas invisíveis atingidas.",
    },
    {
      id: "avulsa-2",
      campanhaId: campanhaId ?? null,
      titulo: "VÉU DE CINZAS",
      circulo: "2º Círculo",
      categoria: "Avulsa",
      descricao:
        "Nuvem rúnica avulsa que obscurece o campo de visão temporariamente.",
      pm: "3 PM",
      instalado: true,
      avulsa: true,
      execucao: "Padrão",
      alcance: "Curto",
      alvo: "Área de 4m de raio",
      duracao: "Cena",
      resistencia: "Nenhuma",
      efeitoCompleto:
        "Cria uma névoa cinzenta que concede camuflagem para conjuradores aliados dentro da área.",
    },
    {
      id: "avulsa-3",
      campanhaId: campanhaId ?? null,
      titulo: "SIGILO DO ABISMO",
      circulo: "3º Círculo",
      categoria: "Avulsa",
      descricao:
        "Marca rúnica avulsa que detona ao ser cruzada por inimigos.",
      pm: "5 PM",
      instalado: true,
      avulsa: true,
      execucao: "Padrão",
      alcance: "Toque",
      alvo: "Superfície ou objeto",
      duracao: "Até descarregar",
      resistencia: "Vontade reduz metade",
      efeitoCompleto:
        "Grava uma runa oculta que explode causando 5d6 de dano sombrio quando ativada.",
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

  function handleInstalarMagiaDePacote(pacoteId, magiaId) {
    setPacotesMagias((prev) =>
      prev.map((pacote) => {
        if (pacote.id !== pacoteId) return pacote;
        return {
          ...pacote,
          magias: pacote.magias.map((m) =>
            m.id === magiaId ? { ...m, instalado: true } : m
          ),
        };
      })
    );
  }

  function handleBaixarPacoteInteiro(secao, pacoteId) {
    setPacotesMagias((prev) =>
      prev.map((pacote) => {
        if (pacote.id !== pacoteId) return pacote;
        return {
          ...pacote,
          magias: pacote.magias.map((m) => ({ ...m, instalado: true })),
        };
      })
    );
    setPacotesExpandidos((prev) => ({
      ...prev,
      [chaveSecao(secao, pacoteId)]: true,
    }));
  }

  function handleImportarMagiaAvulsa(event) {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;

    const novaMagiaAvulsa = {
      id: `avulsa-${Date.now()}`,
      campanhaId: campanhaId ?? null,
      titulo: arquivo.name.replace(/\.[^/.]+$/, "").toUpperCase(),
      circulo: "Custom",
      categoria: "Avulsa",
      descricao:
        "Magia avulsa adicionada manualmente e pronta para uso na mesa.",
      pm: "Variável",
      instalado: true,
      avulsa: true,
      tamanhoBytes: arquivo.size,
      execucao: "Consultar Documento",
      alcance: "Variável",
      alvo: "Especificado no arquivo",
      duracao: "Variável",
      resistencia: "Variável",
      efeitoCompleto: `Arquivo de runas original: ${arquivo.name}. Magia avulsa indexada para a campanha ativa.`,
    };

    setMagiasAvulsas((prev) => [novaMagiaAvulsa, ...prev]);
    event.target.value = "";
  }

  if (magiaAberta) {
    return (
      <div className={styles.containerGeral}>
        <div className={styles.telaLeituraWiki}>
          <div className={styles.headerLeitura}>
            <button
              type="button"
              className={styles.btnVoltar}
              onClick={() => setMagiaAberta(null)}
            >
              <ChevronLeft size={16} /> Fechar Codex
            </button>
            <div className={styles.tagGrupo}>
              <span className={styles.tagCampanhaLeitura}>
                {magiaAberta.categoria}
              </span>
              <span className={styles.tagPapelLeitura}>{magiaAberta.circulo}</span>
              <span className={styles.tagPmLeitura}>{magiaAberta.pm}</span>
              {magiaAberta.avulsa && (
                <span className={styles.tagExternoLeitura}>Avulsa</span>
              )}
            </div>
          </div>

          <div className={styles.corpoLeitura}>
            <div className={styles.layoutLeituraLivro}>
              <div className={styles.fichaTecnicaMagia}>
                <div className={styles.runaIconWrapper}>
                  <Flame size={48} className={styles.runaIconVisual} />
                </div>
                <div className={styles.atributosGrid}>
                  <div>
                    <strong>Execução:</strong>
                    <p>{magiaAberta.execucao}</p>
                  </div>
                  <div>
                    <strong>Alcance:</strong>
                    <p>{magiaAberta.alcance}</p>
                  </div>
                  <div>
                    <strong>Alvo/Área:</strong>
                    <p>{magiaAberta.alvo}</p>
                  </div>
                  <div>
                    <strong>Duração:</strong>
                    <p>{magiaAberta.duracao}</p>
                  </div>
                  <div>
                    <strong>Resistência:</strong>
                    <p>{magiaAberta.resistencia}</p>
                  </div>
                  <div>
                    <strong>Origem:</strong>
                    <p>{campanhaAtiva?.nome || "Geral"}</p>
                  </div>
                </div>
              </div>

              <div className={styles.textoLeituraWrapper}>
                <div className={styles.tituloAlinhamento}>
                  <Scroll size={28} className={styles.iconSelo} />
                  <h1 className={styles.tituloArtigoNpc}>{magiaAberta.titulo}</h1>
                </div>
                <div className={styles.divisorEstilizado} />
                <p className={styles.textoLoreNpc}>{magiaAberta.efeitoCompleto}</p>

                <div className={styles.caixaAlertaLeitura}>
                  <Wand2 size={18} />
                  <span>
                    Custo modular calculado automaticamente na sua barra de macro de
                    atalhos rápidos.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.rodapeProtegido}>
            <span>
              O Codex Arcano segue as diretrizes universais de conjuração mística da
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

  const bateMagia = (m) => {
    if (!termoBusca) return true;
    return (
      (m.titulo || "").toLowerCase().includes(termoBusca) ||
      (m.categoria || "").toLowerCase().includes(termoBusca) ||
      (m.circulo || "").toLowerCase().includes(termoBusca) ||
      (m.descricao || "").toLowerCase().includes(termoBusca)
    );
  };

  const filtrarPacote = (pacote) => {
    if (!termoBusca) return pacote;
    const bateTituloPacote =
      (pacote.titulo || "").toLowerCase().includes(termoBusca) ||
      (pacote.categoria || "").toLowerCase().includes(termoBusca) ||
      (pacote.descricao || "").toLowerCase().includes(termoBusca);

    const magiasFiltradas = pacote.magias.filter(bateMagia);
    if (bateTituloPacote) return pacote;
    if (magiasFiltradas.length > 0) {
      return { ...pacote, magias: magiasFiltradas };
    }
    return null;
  };

  const pacotesReais = pacotesMagias
    .filter(mesmaCampanha)
    .filter((p) => p.magias.length > 1);

  const magiasUnitariasCatalogo = pacotesMagias
    .filter(mesmaCampanha)
    .filter((p) => p.magias.length === 1)
    .flatMap((p) =>
      p.magias.map((m) => ({
        pacoteId: p.id,
        magia: m,
      }))
    );

  const magiasInstaladasSistema = pacotesMagias
    .filter(mesmaCampanha)
    .flatMap((pacote) =>
      pacote.magias
        .filter((m) => m.instalado && bateMagia(m))
        .map((m) => ({ pacoteId: pacote.id, magia: m }))
    );

  const magiasAvulsasInstaladas = magiasAvulsas
    .filter(mesmaCampanha)
    .filter((m) => m.instalado && bateMagia(m));

  const pacotesCompletosSuperior = pacotesReais
    .filter((p) => p.magias.every((m) => m.instalado))
    .map(filtrarPacote)
    .filter(Boolean);

  const cardsParciaisSuperior = [
    ...pacotesReais
      .filter(
        (p) =>
          p.magias.some((m) => m.instalado) &&
          !p.magias.every((m) => m.instalado)
      )
      .flatMap((p) =>
        p.magias
          .filter((m) => m.instalado && bateMagia(m))
          .map((m) => ({ pacoteId: p.id, magia: m }))
      ),
    ...magiasUnitariasCatalogo.filter(
      ({ magia }) => magia.instalado && bateMagia(magia)
    ),
  ];

  const temConjuntoAbertoTop = pacotesCompletosSuperior.some((pacote) =>
    Boolean(pacotesExpandidos[chaveSecao("top", pacote.id)] || termoBusca)
  );

  const todosDisponiveis = pacotesReais
    .filter((p) => p.magias.some((m) => !m.instalado))
    .map(filtrarPacote)
    .filter(Boolean);

  const cardsUnitariosDisponiveis = magiasUnitariasCatalogo.filter(
    ({ magia }) => !magia.instalado && bateMagia(magia)
  );

  const temConjuntoAbertoBottom = todosDisponiveis.some((pacote) =>
    Boolean(pacotesExpandidos[chaveSecao("bottom", pacote.id)] || termoBusca)
  );

  const todasMagiasAvulsas = magiasAvulsas
    .filter(mesmaCampanha)
    .filter(bateMagia);

  const memoriaTotalAvulsas = todasMagiasAvulsas.reduce(
    (acc, item) => acc + calcularTamanhoMagiaBytes(item),
    0
  );

  function renderCardMagiaSolta(
    magia,
    pacoteId = null,
    { alinhadoComConjunto = false, mostrarMemoria = false } = {}
  ) {
    const memoriaBytes = calcularTamanhoMagiaBytes(magia);

    return (
      <div
        key={magia.id}
        className={`${styles.cardLivro} ${
          alinhadoComConjunto ? styles.cardAvulsoAlinhado : ""
        }`}
      >
        <div className={styles.capaLivroContainer}>
          <div className={styles.backgroundRunaVisual} />
          <Wand2 className={styles.imagemCapaIcone} size={36} />
          <div className={styles.overlayCapa}>
            <span className={styles.badgeCategoriaCapa}>{magia.categoria}</span>
          </div>
        </div>

        <div className={styles.livroInfoCorpo}>
          <div className={styles.livroMetaHeader}>
            <span className={styles.livroVersao}>{magia.circulo}</span>
            <span className={styles.badgeMana}>{magia.pm}</span>
          </div>

          <h4>{magia.titulo}</h4>
          <p className={styles.descricaoLivroShort}>{magia.descricao}</p>

          {mostrarMemoria && (
            <div className={styles.rodapeMemoria}>
              <HardDrive size={13} />
              <span>Memória: {formatarMemoriaBytes(memoriaBytes)}</span>
            </div>
          )}

          {magia.instalado ? (
            <button
              type="button"
              className={styles.btnAbrirLivro}
              onClick={() => setMagiaAberta(magia)}
            >
              <Scroll size={14} /> Detalhar Matriz
            </button>
          ) : (
            <button
              type="button"
              className={styles.btnInstalarLivro}
              onClick={() =>
                pacoteId && handleInstalarMagiaDePacote(pacoteId, magia.id)
              }
            >
              <DownloadCloud size={14} /> Sintonizar Runa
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
    const totalMagias = pacote.magias.length;
    const qtdInstaladas = pacote.magias.filter((m) => m.instalado).length;
    const pacoteCompletoInstalado =
      totalMagias > 0 && qtdInstaladas === totalMagias;
    const expandido = Boolean(
      pacotesExpandidos[chaveSecao(secao, pacote.id)] || termoBusca
    );
    const cartasAmostra = pacote.magias.slice(0, 3);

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
                  {qtdInstaladas}/{totalMagias} magias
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
                  <PackageCheck size={15} /> Baixar Pacote ({totalMagias})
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
            {pacote.magias.map((magia) =>
              renderCardMagiaSolta(magia, pacote.id)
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
        title="Clique para abrir o pacote em retângulo e ver todas as magias"
      >
        <div className={styles.topoCubo}>
          <span className={styles.badgeCategoriaCapa}>{pacote.categoria}</span>
          <span className={styles.contadorPasta}>
            {qtdInstaladas}/{totalMagias}
          </span>
        </div>

        <div className={styles.lequeVisual}>
          {cartasAmostra[1] && (
            <div className={`${styles.cartaLeque} ${styles.cartaEsquerda}`}>
              <Wand2 size={20} className={styles.iconeCartaLeque} />
              <span className={styles.tituloCartaLeque}>
                {cartasAmostra[1].titulo}
              </span>
            </div>
          )}

          {cartasAmostra[2] && (
            <div className={`${styles.cartaLeque} ${styles.cartaDireita}`}>
              <Wand2 size={20} className={styles.iconeCartaLeque} />
              <span className={styles.tituloCartaLeque}>
                {cartasAmostra[2].titulo}
              </span>
            </div>
          )}

          <div className={`${styles.cartaLeque} ${styles.cartaCentro}`}>
            <Wand2 size={26} className={styles.iconeCartaLeque} />
            <strong className={styles.tituloCartaLeque}>
              {cartasAmostra[0]?.titulo || pacote.titulo}
            </strong>
            <span className={styles.seloQtdCartas}>
              <Layers size={12} /> {totalMagias} magias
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
              <PackageCheck size={14} /> Baixar Pacote ({totalMagias})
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
        onChange={handleImportarMagiaAvulsa}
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
            <CheckCircle size={16} /> Magias Instaladas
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
            <Sparkles size={16} /> Todas as Magias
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
            <PlusCircle size={16} /> Magias Adicionadas
          </button>
        </div>

        <div className={styles.buscaWrapper}>
          <Search size={18} className={styles.buscaIcon} />
          <input
            type="text"
            placeholder="Filtrar feitiço, pacote ou círculo..."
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
                  <h3>DO SISTEMA — MAGIAS INSTALADAS</h3>
                  <p>
                    Magias do catálogo do sistema sintonizadas para esta campanha
                  </p>
                </div>
              </div>

              {magiasInstaladasSistema.length > 0 ? (
                <div className={styles.gridLivros}>
                  {magiasInstaladasSistema.map(({ pacoteId, magia }) =>
                    renderCardMagiaSolta(magia, pacoteId)
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Nenhuma magia do catálogo do sistema instalada nesta campanha.
                  </span>
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>DE FORA — AVULSAS ADICIONADAS</h3>
                  <p>
                    Magias avulsas adicionadas externamente para esta campanha
                  </p>
                </div>
              </div>

              {magiasAvulsasInstaladas.length > 0 ? (
                <div className={styles.gridLivros}>
                  {magiasAvulsasInstaladas.map((magia) =>
                    renderCardMagiaSolta(magia)
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Nenhuma magia avulsa adicionada nesta campanha.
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
                  <h3>NO GRIMÓRIO & PARCIALMENTE SINTONIZADOS</h3>
                  <p>
                    Pacotes completos como conjunto e cards avulsos das magias já
                    instaladas de pacotes parciais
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
                  {cardsParciaisSuperior.map(({ pacoteId, magia }) =>
                    renderCardMagiaSolta(magia, pacoteId, {
                      alinhadoComConjunto: temConjuntoAbertoTop,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Nenhum pacote completo ou magia sintonizada nesta campanha até
                    o momento.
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
                    magia individualmente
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
                  {cardsUnitariosDisponiveis.map(({ pacoteId, magia }) =>
                    renderCardMagiaSolta(magia, pacoteId, {
                      alinhadoComConjunto: temConjuntoAbertoBottom,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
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
                <h3>MAGIAS AVULSAS ADICIONADAS</h3>
                <p>
                  Cards de magias avulsas exibidos individualmente, sem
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
                  <UploadCloud size={16} /> Importar Matriz (.json/.pdf)
                </button>
              </div>
            </div>

            {todasMagiasAvulsas.length > 0 ? (
              <div className={styles.gridLivros}>
                {todasMagiasAvulsas.map((magia) =>
                  renderCardMagiaSolta(magia, null, { mostrarMemoria: true })
                )}
              </div>
            ) : (
              <div className={styles.caixaAlertaLeitura}>
                <ShieldAlert size={18} />
                <span>
                  Nenhuma magia avulsa adicionada nesta campanha.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}