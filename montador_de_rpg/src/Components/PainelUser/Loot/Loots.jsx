import { useState, useRef } from "react";
import {
  Search,
  Sword,
  Coins,
  Trophy,
  Package,
  Sparkles,
  PlusCircle,
  UploadCloud,
  Eye,
  CheckCircle,
  ChevronLeft,
  ShieldAlert,
  PackageCheck,
  Layers,
  Minimize2,
  HardDrive,
  Clock,
  Send,
} from "lucide-react";
import styles from "./styles.Loots.module.css";
import { useCampanha } from "../../../Routes/CampanhaContext";

function formatarMemoriaBytes(bytes = 0) {
  const valor = Number(bytes) || 0;
  if (valor < 1024) return `${valor} B`;
  if (valor < 1024 * 1024) return `${(valor / 1024).toFixed(1)} KB`;
  return `${(valor / (1024 * 1024)).toFixed(2)} MB`;
}

function calcularTamanhoItemBytes(item) {
  if (typeof item?.tamanhoBytes === "number" && item.tamanhoBytes > 0) {
    return item.tamanhoBytes;
  }
  return new Blob([JSON.stringify(item || {})]).size;
}

export default function Loots() {
  const { campanhaId, campanhaAtiva } = useCampanha();

  const [abaAtiva, setAbaAtiva] = useState("todos");
  const [busca, setBusca] = useState("");
  const [itemAberto, setItemAberto] = useState(null);
  const [pacotesExpandidos, setPacotesExpandidos] = useState({});

  const fileInputRef = useRef(null);

  const [pacotesLoots, setPacotesLoots] = useState([
    {
      id: "pacote-reliquias-eter",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: RELÍQUIAS DO ÉTER",
      categoria: "Épico",
      descricao:
        "Armamentos rúnicos e acessórios arcanos forjados sob influência astral.",
      itens: [
        {
          id: "item-1",
          titulo: "LÂMINA RÚNICA DE VECTARIA",
          subtitulo: "Arma Marcial (Espada Longa)",
          categoria: "Raro",
          descricao:
            "Forjada sob a influência do Cometa de Éter. Runas azuladas piscam na lâmina quando inimigos mágicos se aproximam.",
          custo: "1.500 TO",
          instalado: true,
          standBy: false,
          externo: false,
          propriedades: "+1 no acerto, causa +1d6 de dano de eletricidade",
          efeitoCompleto:
            "Esta lâmina canaliza fúria elemental. Uma vez por cena, o portador pode gastar uma ação de movimento para imbuir a arma com eletricidade estática, aumentando a margem de ameaça em +2 contra alvos vestindo armadura metálica.",
        },
        {
          id: "item-2",
          titulo: "ANEL DO ÉTER CONCENTRADO",
          subtitulo: "Acessório (Anel)",
          categoria: "Épico",
          descricao:
            "Uma joia esculpida a partir de um fragmento puro de cristal de mana.",
          custo: "4.200 TO",
          instalado: true,
          standBy: true,
          externo: false,
          propriedades:
            "Reduz o custo do primeiro feitiço do dia em -1 PM",
          efeitoCompleto:
            "O anel pulsa em sincronia com os canais de éter do conjurador. Sempre que o usuário falhar em um teste de resistência mágica, ele pode absorver parte do impacto regenerando 1d4 PM temporários.",
        },
      ],
    },
    {
      id: "pacote-tesouros-tenebra",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: VÉU DE TENEBRA",
      categoria: "Lendário",
      descricao:
        "Artefatos sombrios e relíquias furtivas reservadas para encontros de alto risco.",
      itens: [
        {
          id: "item-3",
          titulo: "MANTO DAS SOMBRAS",
          subtitulo: "Vestimenta",
          categoria: "Lendário",
          descricao:
            "Tecido com fios extraídos do próprio plano sombrio. Parece absorver a iluminação ao seu redor.",
          custo: "12.000 TO",
          instalado: false,
          standBy: false,
          externo: false,
          propriedades:
            "Vantagem em testes de Furtividade na escuridão. Concede visão no escuro.",
          efeitoCompleto:
            "Sob escuridão total, o portador torna-se incorpóreo contra ataques físicos não-mágicos. Ativar a habilidade máxima do manto drena as energias vitais, exigindo um teste de Fortitude (CD 20) para não ficar fatigado.",
        },
        {
          id: "item-4",
          titulo: "ADAGA DO ECLIPSE",
          subtitulo: "Arma Leve (Adaga)",
          categoria: "Raro",
          descricao:
            "Lâmina enegrecida que silencia passos e drena reflexos luminosos.",
          custo: "2.800 TO",
          instalado: false,
          standBy: false,
          externo: false,
          propriedades: "+2 em Furtividade e +1d8 de dano sombrio em flanco",
          efeitoCompleto:
            "Ao atacar um alvo desprevenido, a adaga envolve a ferida em penumbra, impondo -2 em testes de Percepção do alvo até o fim do turno.",
        },
      ],
    },
    {
      id: "pacote-tesouro-unitario",
      campanhaId: campanhaId ?? null,
      titulo: "PACOTE: SÍMBOLO DE GUARDA",
      categoria: "Raro",
      descricao: "Amuleto protetor unitário para recompensas rápidas de masmorra.",
      itens: [
        {
          id: "item-5",
          titulo: "AMULETO DA ÉGIDE DOURADA",
          subtitulo: "Acessório (Colar)",
          categoria: "Raro",
          descricao:
            "Medalhão gravado com selos antigos que desviam golpes fatais.",
          custo: "1.900 TO",
          instalado: false,
          standBy: false,
          externo: false,
          propriedades: "+2 em Defesa e resistência a dano mágico 3",
          efeitoCompleto:
            "Uma vez por descanso longo, o portador pode ativar o amuleto como reação para ganhar +4 na Defesa contra um único ataque.",
        },
      ],
    },
  ]);

  const [itensAvulsos, setItensAvulsos] = useState([
    {
      id: "item-homebrew-1",
      campanhaId: campanhaId ?? null,
      titulo: "CÁLICE DO VAMPIRO HOMEBREW",
      subtitulo: "Artefato Customizado",
      categoria: "Externo",
      descricao:
        "Item customizado importado das tabelas comunitárias do mestre.",
      custo: "Variável",
      instalado: true,
      standBy: true,
      externo: true,
      propriedades:
        "Armazena essência vital drenada de inimigos caídos.",
      efeitoCompleto:
        "Este item experimental permite que personagens de alinhamento sombrio curvem as leis da morte. Cada abate acumula 1 carga de Sangue. O mestre deve consultar o PDF customizado anexado para os custos de dissipação.",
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

  function handlePrepararItemDePacote(pacoteId, itemId) {
    setPacotesLoots((prev) =>
      prev.map((pacote) => {
        if (pacote.id !== pacoteId) return pacote;
        return {
          ...pacote,
          itens: pacote.itens.map((item) =>
            item.id === itemId
              ? { ...item, instalado: true, standBy: true }
              : item
          ),
        };
      })
    );
  }

  function handleBaixarPacoteInteiro(secao, pacoteId) {
    setPacotesLoots((prev) =>
      prev.map((pacote) => {
        if (pacote.id !== pacoteId) return pacote;
        return {
          ...pacote,
          itens: pacote.itens.map((item) =>
            item.instalado
              ? item
              : { ...item, instalado: true, standBy: true }
          ),
        };
      })
    );
    setPacotesExpandidos((prev) => ({
      ...prev,
      [chaveSecao(secao, pacoteId)]: true,
    }));
  }

  function handleEntregarStandBy(itemId, isAvulso = false) {
    if (isAvulso) {
      setItensAvulsos((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, instalado: true, standBy: false }
            : item
        )
      );
      return;
    }

    setPacotesLoots((prev) =>
      prev.map((pacote) => ({
        ...pacote,
        itens: pacote.itens.map((item) =>
          item.id === itemId
            ? { ...item, instalado: true, standBy: false }
            : item
        ),
      }))
    );
  }

  function handleColocarEmStandBy(itemId, isAvulso = false) {
    if (isAvulso) {
      setItensAvulsos((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, instalado: true, standBy: true }
            : item
        )
      );
      return;
    }

    setPacotesLoots((prev) =>
      prev.map((pacote) => ({
        ...pacote,
        itens: pacote.itens.map((item) =>
          item.id === itemId
            ? { ...item, instalado: true, standBy: true }
            : item
        ),
      }))
    );
  }

  function handleImportarLoot(event) {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;

    const novoItem = {
      id: `item-externo-${Date.now()}`,
      campanhaId: campanhaId ?? null,
      titulo: arquivo.name.replace(/\.[^/.]+$/, "").toUpperCase(),
      subtitulo: "Artefato Externo",
      categoria: "Externo",
      descricao:
        "Matriz de propriedades externas adicionada manualmente pelo painel do Mestre.",
      custo: "Consultar Mestre",
      instalado: true,
      standBy: true,
      externo: true,
      tamanhoBytes: arquivo.size,
      propriedades: "Propriedades brutas lidas do arquivo importado.",
      efeitoCompleto: `Arquivo original de loots: ${arquivo.name}. O pacote de regras customizado foi vinculado à campanha ativa e colocado em stand-by na mesa.`,
    };

    setItensAvulsos((prev) => [novoItem, ...prev]);
    event.target.value = "";
  }

  if (itemAberto) {
    return (
      <div className={styles.containerGeral}>
        <div className={styles.telaLeituraWiki}>
          <div className={styles.headerLeitura}>
            <button
              type="button"
              className={styles.btnVoltar}
              onClick={() => setItemAberto(null)}
            >
              <ChevronLeft size={16} /> Voltar ao Arsenal
            </button>
            <div className={styles.tagGrupo}>
              <span className={styles.tagCampanhaLeitura}>
                {itemAberto.categoria}
              </span>
              <span className={styles.tagPapelLeitura}>
                {itemAberto.subtitulo}
              </span>
              <span className={styles.tagPmLeitura}>{itemAberto.custo}</span>
              {itemAberto.standBy && (
                <span className={styles.tagStandByLeitura}>Em Stand-by</span>
              )}
              {itemAberto.externo && (
                <span className={styles.tagExternoLeitura}>Homebrew</span>
              )}
            </div>
          </div>

          <div className={styles.corpoLeitura}>
            <div className={styles.layoutLeituraLivro}>
              <div className={styles.fichaTecnicaMagia}>
                <div className={styles.runaIconWrapper}>
                  <Sword size={48} className={styles.runaIconVisual} />
                </div>
                <div className={styles.atributosGrid}>
                  <div>
                    <strong>Propriedades Básicas:</strong>
                    <p>{itemAberto.propriedades}</p>
                  </div>
                  <div>
                    <strong>Valor de Mercado:</strong>
                    <p>{itemAberto.custo}</p>
                  </div>
                  <div>
                    <strong>Status na Mesa:</strong>
                    <p>
                      {itemAberto.standBy
                        ? "Em Stand-by (Aguardando entrega)"
                        : "Entregue ao Grupo"}
                    </p>
                  </div>
                  <div>
                    <strong>Origem de Campanha:</strong>
                    <p>{campanhaAtiva?.nome || "Geral"}</p>
                  </div>
                </div>
              </div>

              <div className={styles.textoLeituraWrapper}>
                <div className={styles.tituloAlinhamento}>
                  <Trophy size={28} className={styles.iconSelo} />
                  <h1 className={styles.tituloArtigoNpc}>
                    {itemAberto.titulo}
                  </h1>
                </div>
                <div className={styles.divisorEstilizado} />
                <p className={styles.textoLoreNpc}>
                  {itemAberto.efeitoCompleto}
                </p>

                <div className={styles.caixaAlertaLeitura}>
                  <Package size={18} />
                  <span>
                    Modificadores de bônus e perícias calculados automaticamente
                    na ficha do portador.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.rodapeProtegido}>
            <span>
              O Codex de Recompensas segue as regras de gerenciamento de tesouro
              estabelecidas pelo Mestre da Mesa
              {campanhaAtiva?.nome ? ` (${campanhaAtiva.nome})` : ""}.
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

  const bateItem = (item) => {
    if (!termoBusca) return true;
    return (
      (item.titulo || "").toLowerCase().includes(termoBusca) ||
      (item.subtitulo || "").toLowerCase().includes(termoBusca) ||
      (item.categoria || "").toLowerCase().includes(termoBusca) ||
      (item.descricao || "").toLowerCase().includes(termoBusca)
    );
  };

  const filtrarPacote = (pacote) => {
    if (!termoBusca) return pacote;
    const bateTituloPacote =
      (pacote.titulo || "").toLowerCase().includes(termoBusca) ||
      (pacote.categoria || "").toLowerCase().includes(termoBusca) ||
      (pacote.descricao || "").toLowerCase().includes(termoBusca);

    const itensFiltrados = pacote.itens.filter(bateItem);
    if (bateTituloPacote) return pacote;
    if (itensFiltrados.length > 0) {
      return { ...pacote, itens: itensFiltrados };
    }
    return null;
  };

  const pacotesReais = pacotesLoots
    .filter(mesmaCampanha)
    .filter((p) => p.itens.length > 1);

  const itensUnitariosCatalogo = pacotesLoots
    .filter(mesmaCampanha)
    .filter((p) => p.itens.length === 1)
    .flatMap((p) =>
      p.itens.map((item) => ({
        pacoteId: p.id,
        item,
      }))
    );

  // ABA 1: TODOS OS ITENS (Catálogo estilo Game Pass)
  const pacotesCompletosSuperior = pacotesReais
    .filter((p) => p.itens.every((item) => item.instalado))
    .map(filtrarPacote)
    .filter(Boolean);

  const cardsParciaisSuperior = [
    ...pacotesReais
      .filter(
        (p) =>
          p.itens.some((item) => item.instalado) &&
          !p.itens.every((item) => item.instalado)
      )
      .flatMap((p) =>
        p.itens
          .filter((item) => item.instalado && bateItem(item))
          .map((item) => ({ pacoteId: p.id, item }))
      ),
    ...itensUnitariosCatalogo.filter(
      ({ item }) => item.instalado && bateItem(item)
    ),
  ];

  const temConjuntoAbertoTop = pacotesCompletosSuperior.some((pacote) =>
    Boolean(pacotesExpandidos[chaveSecao("top", pacote.id)] || termoBusca)
  );

  const todosDisponiveis = pacotesReais
    .filter((p) => p.itens.some((item) => !item.instalado))
    .map(filtrarPacote)
    .filter(Boolean);

  const cardsUnitariosDisponiveis = itensUnitariosCatalogo.filter(
    ({ item }) => !item.instalado && bateItem(item)
  );

  const temConjuntoAbertoBottom = todosDisponiveis.some((pacote) =>
    Boolean(pacotesExpandidos[chaveSecao("bottom", pacote.id)] || termoBusca)
  );

  // ABA 2: ITENS DISTRIBUÍDOS (Com Mesa em Stand-by)
  const itensStandBy = [
    ...pacotesLoots
      .filter(mesmaCampanha)
      .flatMap((pacote) =>
        pacote.itens
          .filter((item) => item.instalado && item.standBy && bateItem(item))
          .map((item) => ({ pacoteId: pacote.id, item, isAvulso: false }))
      ),
    ...itensAvulsos
      .filter(mesmaCampanha)
      .filter((item) => item.instalado && item.standBy && bateItem(item))
      .map((item) => ({ pacoteId: null, item, isAvulso: true })),
  ];

  const itensEntreguesSistema = pacotesLoots
    .filter(mesmaCampanha)
    .flatMap((pacote) =>
      pacote.itens
        .filter((item) => item.instalado && !item.standBy && bateItem(item))
        .map((item) => ({ pacoteId: pacote.id, item }))
    );

  const itensAvulsosEntregues = itensAvulsos
    .filter(mesmaCampanha)
    .filter((item) => item.instalado && !item.standBy && bateItem(item));

  // ABA 3: ITENS ADICIONADOS
  const todosItensAvulsos = itensAvulsos
    .filter(mesmaCampanha)
    .filter(bateItem);

  const memoriaTotalAvulsos = todosItensAvulsos.reduce(
    (acc, item) => acc + calcularTamanhoItemBytes(item),
    0
  );

  function renderCardLootSolto(
    item,
    pacoteId = null,
    {
      alinhadoComConjunto = false,
      mostrarMemoria = false,
      modoStandBy = false,
      permitirMoverStandBy = false,
      isAvulso = false,
    } = {}
  ) {
    const memoriaBytes = calcularTamanhoItemBytes(item);
    const classeRaridade =
      styles[`raridade-${(item.categoria || "").toLowerCase()}`] || "";

    return (
      <div
        key={item.id}
        className={`${styles.cardLivro} ${
          alinhadoComConjunto ? styles.cardAvulsoAlinhado : ""
        }`}
      >
        <div className={styles.capaLivroContainer}>
          <div className={styles.backgroundRunaVisual} />
          <Sword className={styles.imagemCapaIcone} size={40} />
          <div className={styles.overlayCapa}>
            <span className={`${styles.badgeCategoriaCapa} ${classeRaridade}`}>
              {item.categoria}
            </span>
            {item.standBy && (
              <span className={styles.badgeStandByCapa}>Stand-by</span>
            )}
          </div>
        </div>

        <div className={styles.livroInfoCorpo}>
          <div className={styles.livroMetaHeader}>
            <span className={styles.livroVersao}>{item.subtitulo}</span>
            <span className={styles.badgeCusto}>
              <Coins size={10} /> {item.custo}
            </span>
          </div>

          <h4 className={styles.tituloCardPadronizado}>{item.titulo}</h4>
          <p className={styles.descricaoLivroShort}>{item.descricao}</p>

          {mostrarMemoria && (
            <div className={styles.rodapeMemoria}>
              <HardDrive size={13} />
              <span>Memória: {formatarMemoriaBytes(memoriaBytes)}</span>
            </div>
          )}

          {modoStandBy ? (
            <div className={styles.grupoBotoesCard}>
              <button
                type="button"
                className={styles.btnInstalarLivro}
                onClick={() => handleEntregarStandBy(item.id, isAvulso)}
              >
                <Send size={13} /> Entregar ao Grupo
              </button>
              <button
                type="button"
                className={styles.btnSecundarioIcone}
                onClick={() => setItemAberto(item)}
                title="Inspecionar Item"
              >
                <Eye size={14} />
              </button>
            </div>
          ) : item.instalado ? (
            <div className={styles.grupoBotoesCard}>
              <button
                type="button"
                className={styles.btnAbrirLivro}
                onClick={() => setItemAberto(item)}
              >
                <Eye size={14} /> Inspecionar Item
              </button>
              {permitirMoverStandBy && (
                <button
                  type="button"
                  className={styles.btnSecundarioIcone}
                  onClick={() => handleColocarEmStandBy(item.id, isAvulso)}
                  title="Mover para Stand-by na Mesa"
                >
                  <Clock size={14} />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              className={styles.btnInstalarLivro}
              onClick={() =>
                pacoteId && handlePrepararItemDePacote(pacoteId, item.id)
              }
            >
              <Trophy size={14} /> Preparar na Mesa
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
    const totalItens = pacote.itens.length;
    const qtdPreparados = pacote.itens.filter((item) => item.instalado).length;
    const pacoteCompletoInstalado =
      totalItens > 0 && qtdPreparados === totalItens;
    const expandido = Boolean(
      pacotesExpandidos[chaveSecao(secao, pacote.id)] || termoBusca
    );
    const cartasAmostra = pacote.itens.slice(0, 3);
    const classeRaridadePacote =
      styles[`raridade-${(pacote.categoria || "").toLowerCase()}`] || "";

    if (expandido) {
      return (
        <div key={pacote.id} className={styles.pacoteRetanguloExpandido}>
          <div className={styles.cabecalhoRetangulo}>
            <div>
              <div className={styles.pastaLinhaTopo}>
                <span
                  className={`${styles.badgeCategoriaCapa} ${classeRaridadePacote}`}
                >
                  {pacote.categoria}
                </span>
                <span className={styles.contadorPasta}>
                  {qtdPreparados}/{totalItens} itens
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
                  <PackageCheck size={15} /> Preparar Pacote ({totalItens})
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
            {pacote.itens.map((item) => renderCardLootSolto(item, pacote.id))}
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
        title="Clique para abrir o pacote em retângulo e ver todos os itens"
      >
        <div className={styles.topoCubo}>
          <span
            className={`${styles.badgeCategoriaCapa} ${classeRaridadePacote}`}
          >
            {pacote.categoria}
          </span>
          <span className={styles.contadorPasta}>
            {qtdPreparados}/{totalItens}
          </span>
        </div>

        <div className={styles.lequeVisual}>
          {cartasAmostra[1] && (
            <div className={`${styles.cartaLeque} ${styles.cartaEsquerda}`}>
              <Sword size={20} className={styles.iconeCartaLeque} />
              <span className={styles.tituloCartaLeque}>
                {cartasAmostra[1].titulo}
              </span>
            </div>
          )}

          {cartasAmostra[2] && (
            <div className={`${styles.cartaLeque} ${styles.cartaDireita}`}>
              <Sword size={20} className={styles.iconeCartaLeque} />
              <span className={styles.tituloCartaLeque}>
                {cartasAmostra[2].titulo}
              </span>
            </div>
          )}

          <div className={`${styles.cartaLeque} ${styles.cartaCentro}`}>
            <Sword size={26} className={styles.iconeCartaLeque} />
            <strong className={styles.tituloCartaLeque}>
              {cartasAmostra[0]?.titulo || pacote.titulo}
            </strong>
            <span className={styles.seloQtdCartas}>
              <Layers size={12} /> {totalItens} itens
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
              <PackageCheck size={14} /> Preparar Pacote ({totalItens})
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
        onChange={handleImportarLoot}
      />

      {/* HEADER DE SELEÇÃO E FILTROS */}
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
            <Sparkles size={16} /> Todos os Itens
          </button>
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
            <CheckCircle size={16} /> Itens Distribuídos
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
            <PlusCircle size={16} /> Itens Adicionados
          </button>
        </div>

        <div className={styles.buscaWrapper}>
          <Search size={18} className={styles.buscaIcon} />
          <input
            type="text"
            placeholder="Filtrar item, pacote ou raridade..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </div>

      {/* PAINEL ROLÁVEL */}
      <div className={styles.painelRolavel}>
        {/* ABA 1: TODOS OS ITENS */}
        {abaAtiva === "todos" && (
          <div className={styles.secaoLayout}>
            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>NO ARSENAL & PARCIALMENTE DISTRIBUÍDOS</h3>
                  <p>
                    Pacotes completos como conjunto e cards avulsos dos itens já
                    separados de pacotes parciais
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
                  {cardsParciaisSuperior.map(({ pacoteId, item }) =>
                    renderCardLootSolto(item, pacoteId, {
                      alinhadoComConjunto: temConjuntoAbertoTop,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Nenhum pacote completo ou tesouro preparado nesta campanha
                    até o momento.
                  </span>
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>PACOTES DISPONÍVEIS (PACOTE INTEIRO OU UM A UM)</h3>
                  <p>
                    Prepare o pacote inteiro ou abra o cubo para selecionar cada
                    item individualmente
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
                  {cardsUnitariosDisponiveis.map(({ pacoteId, item }) =>
                    renderCardLootSolto(item, pacoteId, {
                      alinhadoComConjunto: temConjuntoAbertoBottom,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Todos os pacotes disponíveis já estão preparados ou não há
                    correspondência na busca.
                  </span>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ABA 2: ITENS DISTRIBUÍDOS & MESA EM STAND-BY */}
        {abaAtiva === "instalados" && (
          <div className={styles.secaoLayout}>
            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>MESA EM STAND-BY — PRONTOS PARA ENTREGA</h3>
                  <p>
                    Tesouros separados pelo mestre aguardando o momento da
                    recompensa na sessão
                  </p>
                </div>
                <span className={styles.badgeStandByContador}>
                  <Clock size={14} /> {itensStandBy.length} em stand-by
                </span>
              </div>

              {itensStandBy.length > 0 ? (
                <div className={styles.gridLivros}>
                  {itensStandBy.map(({ pacoteId, item, isAvulso }) =>
                    renderCardLootSolto(item, pacoteId, {
                      modoStandBy: true,
                      isAvulso,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <Clock size={18} />
                  <span>
                    Nenhum item em stand-by na mesa. Prepare itens na aba Todos
                    os Itens ou mova um item já entregue para cá.
                  </span>
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>DO SISTEMA — ITENS ENTREGUES AO GRUPO</h3>
                  <p>
                    Tesouros do catálogo oficial já distribuídos aos jogadores
                    nesta campanha
                  </p>
                </div>
              </div>

              {itensEntreguesSistema.length > 0 ? (
                <div className={styles.gridLivros}>
                  {itensEntreguesSistema.map(({ pacoteId, item }) =>
                    renderCardLootSolto(item, pacoteId, {
                      permitirMoverStandBy: true,
                      isAvulso: false,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Nenhum item do catálogo foi entregue ao grupo nesta
                    campanha.
                  </span>
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>DE FORA — HOMEBREWS ENTREGUES</h3>
                  <p>
                    Artefatos externos adicionados e já entregues aos jogadores
                  </p>
                </div>
              </div>

              {itensAvulsosEntregues.length > 0 ? (
                <div className={styles.gridLivros}>
                  {itensAvulsosEntregues.map((item) =>
                    renderCardLootSolto(item, null, {
                      permitirMoverStandBy: true,
                      isAvulso: true,
                    })
                  )}
                </div>
              ) : (
                <div className={styles.caixaAlertaLeitura}>
                  <ShieldAlert size={18} />
                  <span>
                    Nenhum item externo entregue ao grupo nesta campanha.
                  </span>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ABA 3: ITENS ADICIONADOS */}
        {abaAtiva === "externos" && (
          <div className={styles.secaoLayout}>
            <div className={styles.subHeaderInterno}>
              <div>
                <h3>ARTEFATOS HOMEBREW CADASTRADOS</h3>
                <p>
                  Cards de itens avulsos exibidos individualmente, sem
                  agrupamento em pacote
                </p>
              </div>

              <div className={styles.acoesExternos}>
                <span className={styles.badgeMemoriaTotal}>
                  <HardDrive size={14} /> Total:{" "}
                  {formatarMemoriaBytes(memoriaTotalAvulsos)}
                </span>
                <button
                  type="button"
                  className={styles.btnImportar}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud size={16} /> Importar Tabela (.json/.pdf)
                </button>
              </div>
            </div>

            {todosItensAvulsos.length > 0 ? (
              <div className={styles.gridLivros}>
                {todosItensAvulsos.map((item) =>
                  renderCardLootSolto(item, null, { mostrarMemoria: true })
                )}
              </div>
            ) : (
              <div className={styles.caixaAlertaLeitura}>
                <ShieldAlert size={18} />
                <span>
                  Nenhum artefato ou loot externo cadastrado nesta campanha.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}