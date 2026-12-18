import { useState, useRef, useEffect, useCallback } from "react";
import {Search, BookOpen, DownloadCloud, Trash2, CheckCircle, 
  ChevronLeft, Library, PlusCircle, UploadCloud, ArrowLeft, 
  ArrowRight, HardDrive, ShieldCheck, AlertCircle,} from "lucide-react";
import MytB from "../../../assets/livros/Mythic_BastionLand.png";
import styles from "./styles.Compendio.module.css";
import { sistemaService } from "../../../services/sistemaService";
import { compendioService } from "../../../services/compendioService";
import RenderizadorConteudo from "./RenderizadorConteudo";

const CAPA_PADRAO = MytB;
const STORAGE_EXTERNOS_KEY = "compendio_livros_externos_v1";
const LIMITE_PADRAO_BYTES = 104857600; // 100 MB (espelha limite padrão do backend)

function formatarMemoriaBytes(bytes = 0) {
  const valor = Number(bytes) || 0;
  if (valor < 1024) return `${valor} B`;
  if (valor < 1024 * 1024) return `${(valor / 1024).toFixed(1)} KB`;
  return `${(valor / (1024 * 1024)).toFixed(2)} MB`;
}

function calcularTamanhoLivroBytes(livro) {
  if (typeof livro?.tamanhoBytes === "number" && livro.tamanhoBytes > 0) {
    return livro.tamanhoBytes;
  }
  return new Blob([JSON.stringify(livro || {})]).size;
}

function normalizarSistemaCatalogo(sistema, instaladoPadrao = false) {
  const rawId = sistema.sistemaId ?? sistema.id;
  const tamanhoBytes =
    typeof sistema.tamanhoLivroBytes === "number"
      ? sistema.tamanhoLivroBytes
      : typeof sistema.tamanhoBytes === "number"
      ? sistema.tamanhoBytes
      : calcularTamanhoLivroBytes(sistema);

  return {
    id: `sistema-${rawId}`,
    sistemaId: rawId,
    titulo: sistema.nome || sistema.titulo || "Sistema",
    versao: `v${sistema.versaoSchemas ?? 1}.0`,
    categoria: sistema.eOficial ? "Oficial" : "Homebrew",
    descricao: sistema.descricao || "Sistema de RPG",
    bannerUrl: sistema.urlImagem || CAPA_PADRAO,
    instalado:
      typeof sistema.instaladoNoPerfil === "boolean"
        ? sistema.instaladoNoPerfil
        : typeof sistema.instalado === "boolean"
        ? sistema.instalado
        : instaladoPadrao,
    possuiPdf: Boolean(sistema.possuiPdf ?? sistema.temLivroPdf ?? sistema.urlLivroPdf),
    externo: false,
    verificado: true,
    tamanhoBytes,
    sinopse: `Sistema criado por ${sistema.criadorApelido || "Comunidade"}.`,
    configuracao: sistema.configuracao,
  };
}

function verificarEPrepararLivroExterno(arquivo) {
  if (!arquivo) {
    return { valido: false, motivo: "Nenhum arquivo selecionado." };
  }

  const extensoesValidas = /\.(json|md|markdown|txt|pdf|epub)$/i;
  if (!extensoesValidas.test(arquivo.name || "")) {
    return {
      valido: false,
      motivo: "Formato não suportado na verificação (use .json, .md, .txt, .pdf ou .epub).",
    };
  }

  const limiteBytes = 25 * 1024 * 1024;
  if (arquivo.size <= 0 || arquivo.size > limiteBytes) {
    return {
      valido: false,
      motivo: "Arquivo vazio ou acima do limite permitido (25 MB).",
    };
  }

  const tituloLimpo = arquivo.name
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .toUpperCase();

  return {
    valido: true,
    livro: {
      id: `externo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      titulo: tituloLimpo || "SISTEMA EXTERNO",
      versao: "v1.0",
      categoria: "Externo",
      descricao: "Sistema externo verificado e armazenado no Compêndio.",
      bannerUrl: CAPA_PADRAO,
      instalado: true,
      externo: true,
      verificado: true,
      tamanhoBytes: arquivo.size,
      sinopse: `Arquivo verificado: ${arquivo.name}.`,
      configuracao: {
        paginas: [
          {
            id: "capa",
            titulo: tituloLimpo,
            conteudo: [],
          },
          {
            id: "visao-geral",
            titulo: tituloLimpo,
            conteudo: [
              {
                tipo: "texto",
                alinhamento: "justificado",
                texto: `Módulo externo **${tituloLimpo}** verificado e armazenado localmente a partir de \`${arquivo.name}\` (${formatarMemoriaBytes(
                  arquivo.size
                )}).`,
              },
            ],
          },
        ],
      },
    },
  };
}

export default function Compendio({ usuarioId }) {
  const usuarioAtivoId = usuarioId || localStorage.getItem("usuarioId");

  const [abaAtiva, setAbaAtiva] = useState("instalados");
  const [busca, setBusca] = useState("");
  const [livroAberto, setLivroAberto] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [paginaAtual, setPaginaAtual] = useState(0);
  const [statusVerificacao, setStatusVerificacao] = useState(null);
  const [erroBackend, setErroBackend] = useState("");
  const [processandoId, setProcessandoId] = useState(null);
  const fileInputRef = useRef(null);

  const [cotaArmazenamento, setCotaArmazenamento] = useState({
    espacoUsadoBytes: 0,
    limiteEspacoBytes: LIMITE_PADRAO_BYTES,
  });

  const [livrosExternos, setLivrosExternos] = useState(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_EXTERNOS_KEY);
      if (!salvo) return [];
      const parsed = JSON.parse(salvo);
      return Array.isArray(parsed) ? parsed.filter((item) => item?.verificado !== false) : [];
    } catch {
      return [];
    }
  });

  const [sistemasAPI, setSistemasAPI] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EXTERNOS_KEY, JSON.stringify(livrosExternos));
    } catch {
      // ignora erro de quota
    }
  }, [livrosExternos]);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const carregarCatalogoEConfig = useCallback(async () => {
    setErroBackend("");

    if (usuarioAtivoId) {
      try {
        const catalogo = await compendioService.obterCatalogo(usuarioAtivoId);
        const instalados = (catalogo?.instalados || []).map((s) =>
          normalizarSistemaCatalogo({ ...s, instaladoNoPerfil: true }, true)
        );
        const disponiveis = (catalogo?.disponiveis || []).map((s) =>
          normalizarSistemaCatalogo({ ...s, instaladoNoPerfil: false }, false)
        );

        let detalhesPorId = new Map();
        try {
          const listaCompleta = await sistemaService.listarTodos();
          if (Array.isArray(listaCompleta)) {
            detalhesPorId = new Map(listaCompleta.map((item) => [item.id, item]));
          }
        } catch {
          // fallback caso listarTodos não seja necessário
        }

        const combinados = [...instalados, ...disponiveis].map((item) => {
          const detalhe = detalhesPorId.get(item.sistemaId);
          return detalhe
            ? {
                ...item,
                configuracao: item.configuracao ?? detalhe.configuracao,
                bannerUrl:
                  detalhe.urlImagem || item.bannerUrl || CAPA_PADRAO,
                descricao: detalhe.descricao || item.descricao,
                versao: `v${detalhe.versaoSchemas ?? 1}.0`,
                categoria: detalhe.eOficial ? "Oficial" : "Homebrew",
              }
            : item;
        });

        setSistemasAPI(combinados);
        setCotaArmazenamento({
          espacoUsadoBytes: Number(catalogo?.espacoUsadoBytes) || 0,
          limiteEspacoBytes:
            Number(catalogo?.limiteEspacoBytes) || LIMITE_PADRAO_BYTES,
        });
        return;
      } catch (err) {
        setErroBackend(
          err.response?.data?.mensagem ||
            err.response?.data?.message ||
            "Falha ao consultar o catálogo no backend."
        );
      }
    }

    sistemaService
      .listarTodos()
      .then((data) => {
        if (!Array.isArray(data)) return;
        const livrosDeSistema = data.map((sistema) => {
          const instaladoFlag =
            typeof sistema.instalado === "boolean"
              ? sistema.instalado
              : typeof sistema.adquirido === "boolean"
              ? sistema.adquirido
              : true;

          return normalizarSistemaCatalogo(
            { ...sistema, instaladoNoPerfil: instaladoFlag },
            instaladoFlag
          );
        });
        setSistemasAPI(livrosDeSistema);
      })
      .catch((err) => console.error("Erro ao buscar sistemas", err));
  }, [usuarioAtivoId]);

  useEffect(() => {
    carregarCatalogoEConfig();
  }, [carregarCatalogoEConfig]);

  async function handleInstalarLivro(livro) {
    setErroBackend("");

    if (!usuarioAtivoId || !livro.sistemaId) {
      setSistemasAPI((prev) =>
        prev.map((l) => (l.id === livro.id ? { ...l, instalado: true } : l))
      );
      setLivrosExternos((prev) =>
        prev.map((l) => (l.id === livro.id ? { ...l, instalado: true } : l))
      );
      return;
    }

    try {
      setProcessandoId(livro.id);
      await compendioService.instalarSistema(usuarioAtivoId, livro.sistemaId);
      await carregarCatalogoEConfig();
    } catch (err) {
      setErroBackend(
        err.response?.data?.mensagem ||
          err.response?.data?.message ||
          "Não foi possível instalar o sistema (verifique o limite de armazenamento)."
      );
    } finally {
      setProcessandoId(null);
    }
  }

  async function handleDesinstalarLivro(livro) {
    setErroBackend("");

    if (livro.externo) {
      setLivrosExternos((prev) => prev.filter((l) => l.id !== livro.id));
      return;
    }

    if (!usuarioAtivoId || !livro.sistemaId) {
      setSistemasAPI((prev) =>
        prev.map((l) => (l.id === livro.id ? { ...l, instalado: false } : l))
      );
      return;
    }

    try {
      setProcessandoId(livro.id);
      await compendioService.desinstalarSistema(usuarioAtivoId, livro.sistemaId);
      await carregarCatalogoEConfig();
    } catch (err) {
      setErroBackend(
        err.response?.data?.mensagem ||
          err.response?.data?.message ||
          "Não foi possível desinstalar o sistema."
      );
    } finally {
      setProcessandoId(null);
    }
  }

  function handleImportarLivro(event) {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;

    const resultado = verificarEPrepararLivroExterno(arquivo);
    if (!resultado.valido) {
      setStatusVerificacao({
        tipo: "erro",
        mensagem: resultado.motivo,
      });
      event.target.value = "";
      return;
    }

    setLivrosExternos((prev) => [resultado.livro, ...prev]);
    setStatusVerificacao({
      tipo: "sucesso",
      mensagem: `"${resultado.livro.titulo}" passou na verificação e foi armazenado (${formatarMemoriaBytes(
        resultado.livro.tamanhoBytes
      )}).`,
    });
    event.target.value = "";
  }

  async function abrirLivro(livro) {
    setErroBackend("");
    setPaginaAtual(0);

    const temPaginasJson =
      Array.isArray(livro.configuracao?.paginas) &&
      livro.configuracao.paginas.length > 0;

    if (!livro.externo && usuarioAtivoId && livro.sistemaId && (livro.possuiPdf || !temPaginasJson)) {
      try {
        setProcessandoId(livro.id);
        const urlBlob = await compendioService.obterLivroPdfBlobUrl(
          usuarioAtivoId,
          livro.sistemaId
        );
        if (pdfUrl) URL.revokeObjectURL(pdfUrl);
        setPdfUrl(urlBlob);
        setLivroAberto({ ...livro, modoPdf: true });
        return;
      } catch (err) {
        if (!temPaginasJson) {
          setErroBackend(
            err.response?.data?.mensagem ||
              err.response?.data?.message ||
              "Não foi possível abrir o PDF do sistema."
          );
          return;
        }
      } finally {
        setProcessandoId(null);
      }
    }

    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
    setLivroAberto({ ...livro, modoPdf: false });
  }

  function fecharLivro() {
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
    setLivroAberto(null);
  }

  const filtrarPorBusca = (lista) => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return lista;
    return lista.filter(
      (l) =>
        (l.titulo || "").toLowerCase().includes(termo) ||
        (l.categoria || "").toLowerCase().includes(termo) ||
        (l.descricao || "").toLowerCase().includes(termo)
    );
  };

  const livrosSistemaInstalados = filtrarPorBusca(
    sistemasAPI.filter((l) => l.instalado)
  );

  const livrosSistemaNaoInstalados = filtrarPorBusca(
    sistemasAPI.filter((l) => !l.instalado)
  );

  const livrosExternosVerificados = filtrarPorBusca(
    livrosExternos.filter((l) => l.externo && l.verificado !== false)
  );

  const todosSuperior = filtrarPorBusca([
    ...livrosExternos.filter((l) => l.externo && l.verificado !== false),
    ...sistemasAPI.filter((l) => l.instalado),
  ]);

  const memoriaTotalExternos = livrosExternosVerificados.reduce(
    (acc, item) => acc + calcularTamanhoLivroBytes(item),
    0
  );

  function renderCardLivro(livro, { mostrarMemoria = false } = {}) {
    const memoriaBytes = calcularTamanhoLivroBytes(livro);
    const ocupando = processandoId === livro.id;
    const semEspacoNoPerfil =
      !livro.instalado &&
      !livro.externo &&
      usuarioAtivoId &&
      cotaArmazenamento.espacoUsadoBytes + memoriaBytes >
        cotaArmazenamento.limiteEspacoBytes;

    return (
      <div key={livro.id} className={styles.cardLivro}>
        <div className={styles.capaLivroContainer}>
          <img
            src={livro.bannerUrl || CAPA_PADRAO}
            alt={livro.titulo}
            className={styles.imagemCapa}
          />
          <div className={styles.overlayCapa}>
            <span className={styles.badgeCategoriaCapa}>{livro.categoria}</span>
          </div>
        </div>

        <div className={styles.livroInfoCorpo}>
          <div className={styles.livroMetaHeader}>
            <span className={styles.livroVersao}>{livro.versao}</span>
            {livro.externo ? (
              <span className={styles.statusExterno}>Externo</span>
            ) : livro.instalado ? (
              <span className={styles.statusInstalado}>Instalado</span>
            ) : (
              <span className={styles.statusDisponivel}>Não instalado</span>
            )}
          </div>

          <h4>{livro.titulo}</h4>
          <p className={styles.descricaoLivroShort}>{livro.descricao}</p>

          {(mostrarMemoria || !livro.externo) && (
            <div className={styles.rodapeMemoria}>
              <HardDrive size={13} />
              <span>Memória: {formatarMemoriaBytes(memoriaBytes)}</span>
            </div>
          )}

          {livro.instalado ? (
            <div className={styles.acoesCard}>
              <button
                type="button"
                className={styles.btnAbrirLivro}
                onClick={() => abrirLivro(livro)}
                disabled={ocupando}
              >
                <BookOpen size={14} /> {ocupando ? "Abrindo..." : "Abrir Livro"}
              </button>
              <button
                type="button"
                className={styles.btnDesinstalarLivro}
                onClick={() => handleDesinstalarLivro(livro)}
                disabled={ocupando}
                title="Desinstalar e liberar espaço"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.btnInstalarLivro}
              onClick={() => handleInstalarLivro(livro)}
              disabled={ocupando || semEspacoNoPerfil}
            >
              <DownloadCloud size={14} />
              {semEspacoNoPerfil
                ? "Sem Espaço"
                : ocupando
                ? "Instalando..."
                : "Instalar Módulo"}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (livroAberto) {
    if (livroAberto.modoPdf && pdfUrl) {
      return (
        <div className={styles.fundoLeitura}>
          <div className={styles.navTopo}>
            <button
              type="button"
              onClick={fecharLivro}
              className={styles.btnVoltar}
            >
              <ChevronLeft size={16} /> Fechar Grimório
            </button>
            <div className={styles.tagGrupo}>
              <span className={styles.tagCampanhaLeitura}>{livroAberto.categoria}</span>
              <span className={styles.tagPapelLeitura}>{livroAberto.versao}</span>
              <span className={styles.tagExternoLeitura}>PDF</span>
            </div>
          </div>

          <div className={styles.areaLivro}>
            <iframe
              src={pdfUrl}
              title={livroAberto.titulo}
              className={styles.viewerPdfFrame}
            />
          </div>
        </div>
      );
    }

    const paginas = livroAberto.configuracao?.paginas || [];
    const pagina = paginas[paginaAtual];
    const isCapa = pagina?.id === "capa";

    return (
      <div className={styles.fundoLeitura}>
        <div className={styles.navTopo}>
          <button
            type="button"
            onClick={fecharLivro}
            className={styles.btnVoltar}
          >
            <ChevronLeft size={16} /> Fechar Grimório
          </button>
          <div className={styles.tagGrupo}>
            <span className={styles.tagCampanhaLeitura}>{livroAberto.categoria}</span>
            <span className={styles.tagPapelLeitura}>{livroAberto.versao}</span>
            {livroAberto.externo && (
              <span className={styles.tagExternoLeitura}>Sistema Externo</span>
            )}
          </div>
        </div>

        <div className={styles.areaLivro}>
          <div className={styles.navPaginas}>
            <button
              type="button"
              onClick={() => setPaginaAtual((p) => Math.max(0, p - 1))}
              disabled={paginaAtual === 0}
              className={styles.btnNav}
            >
              <ArrowLeft size={16} /> Anterior
            </button>
            <span className={styles.textoPaginaAtual}>
              {isCapa
                ? "Capa"
                : `Página ${paginaAtual + 1} de ${Math.max(1, paginas.length)}`}
            </span>
            <button
              type="button"
              onClick={() =>
                setPaginaAtual((p) => Math.min(paginas.length - 1, p + 1))
              }
              disabled={paginaAtual >= paginas.length - 1}
              className={styles.btnNav}
            >
              Próxima <ArrowRight size={16} />
            </button>
          </div>

          <div className={styles.pagina}>
            <div
              className={`${styles.conteudoPagina} ${
                isCapa ? styles.conteudoPaginaCapa : ""
              }`}
            >
              {pagina ? (
                isCapa ? (
                  <div className={styles.capaContainer}>
                    <img
                      src={livroAberto.bannerUrl || CAPA_PADRAO}
                      alt={livroAberto.titulo}
                      className={styles.capaImagem}
                    />
                  </div>
                ) : (
                  <article className={styles.article}>
                    <header className={styles.cabecalhoLivro}>
                      <span className={styles.tituloRunning}>
                        {livroAberto.titulo}
                      </span>
                    </header>
                    <h1 className={styles.tituloPagina}>{pagina.titulo}</h1>
                    <RenderizadorConteudo blocos={pagina.conteudo} />
                  </article>
                )
              ) : (
                <p style={{ textAlign: "center", padding: 40 }}>
                  Este livro não possui páginas configuradas.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.containerGeral}>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".json,.md,.markdown,.txt,.pdf,.epub"
        onChange={handleImportarLivro}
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
            <CheckCircle size={16} /> Livros Instalados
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
            <Library size={16} /> Todos os Livros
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
            <PlusCircle size={16} /> Livros de Fora
          </button>
        </div>

        <div className={styles.acoesDireitaHeader}>
          {usuarioAtivoId && (
            <span className={styles.badgeCotaPerfil}>
              <HardDrive size={14} />
              {formatarMemoriaBytes(cotaArmazenamento.espacoUsadoBytes)} /{" "}
              {formatarMemoriaBytes(cotaArmazenamento.limiteEspacoBytes)}
            </span>
          )}

          <div className={styles.buscaWrapper}>
            <Search size={18} className={styles.buscaIcon} />
            <input
              type="text"
              placeholder="Buscar por título ou módulo..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className={styles.painelRolavel}>
        {erroBackend && (
          <div className={styles.alertaVerificacaoErro}>
            <AlertCircle size={16} />
            <span>{erroBackend}</span>
          </div>
        )}

        {abaAtiva === "instalados" && (
          <div className={styles.secaoLayout}>
            <div className={styles.subHeaderInterno}>
              <div>
                <h3>LIVROS INSTALADOS DO SISTEMA</h3>
                <p>Módulos do sistema atualmente instalados e prontos para uso</p>
              </div>
              <span className={styles.badgeResumo}>
                {livrosSistemaInstalados.length} instalados
              </span>
            </div>

            {livrosSistemaInstalados.length > 0 ? (
              <div className={styles.gridLivros}>
                {livrosSistemaInstalados.map((livro) => renderCardLivro(livro))}
              </div>
            ) : (
              <div className={styles.estadoVazio}>
                Nenhum livro do sistema instalado no momento.
              </div>
            )}
          </div>
        )}

        {abaAtiva === "todos" && (
          <div className={styles.secaoLayout}>
            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>ADICIONADOS DE FORA & INSTALADOS</h3>
                  <p>
                    Sistemas externos que você adicionou e módulos do sistema já instalados
                  </p>
                </div>
                <span className={styles.badgeResumo}>
                  {todosSuperior.length} no acervo
                </span>
              </div>

              {todosSuperior.length > 0 ? (
                <div className={styles.gridLivros}>
                  {todosSuperior.map((livro) => renderCardLivro(livro))}
                </div>
              ) : (
                <div className={styles.estadoVazio}>
                  Nenhum livro externo ou instalado encontrado.
                </div>
              )}
            </section>

            <hr className={styles.divisorSecao} />

            <section className={styles.blocoSecaoTodos}>
              <div className={styles.subHeaderInterno}>
                <div>
                  <h3>DISPONÍVEIS PARA INSTALAR</h3>
                  <p>Outros livros do sistema que ainda não foram instalados</p>
                </div>
                <span className={styles.badgeResumo}>
                  {livrosSistemaNaoInstalados.length} disponíveis
                </span>
              </div>

              {livrosSistemaNaoInstalados.length > 0 ? (
                <div className={styles.gridLivros}>
                  {livrosSistemaNaoInstalados.map((livro) => renderCardLivro(livro))}
                </div>
              ) : (
                <div className={styles.estadoVazio}>
                  Todos os livros do sistema já estão instalados ou nenhum corresponde à busca.
                </div>
              )}
            </section>
          </div>
        )}

        {abaAtiva === "externos" && (
          <div className={styles.secaoLayout}>
            <div className={styles.subHeaderInterno}>
              <div>
                <h3>LIVROS DE FORA VERIFICADOS</h3>
                <p>
                  Apenas sistemas que passaram na verificação e foram armazenados no sistema
                </p>
              </div>

              <div className={styles.acoesExternos}>
                <span className={styles.badgeMemoriaTotal}>
                  <HardDrive size={14} /> Total:{" "}
                  {formatarMemoriaBytes(memoriaTotalExternos)}
                </span>
                <button
                  type="button"
                  className={styles.btnImportar}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud size={16} /> Importar Grimório
                </button>
              </div>
            </div>

            {statusVerificacao && (
              <div
                className={
                  statusVerificacao.tipo === "sucesso"
                    ? styles.alertaVerificacaoOk
                    : styles.alertaVerificacaoErro
                }
              >
                <ShieldCheck size={16} />
                <span>{statusVerificacao.mensagem}</span>
              </div>
            )}

            {livrosExternosVerificados.length > 0 ? (
              <div className={styles.gridLivros}>
                {livrosExternosVerificados.map((livro) =>
                  renderCardLivro(livro, { mostrarMemoria: true })
                )}
              </div>
            ) : (
              <div className={styles.estadoVazio}>
                Nenhum sistema externo verificado e armazenado ainda.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}