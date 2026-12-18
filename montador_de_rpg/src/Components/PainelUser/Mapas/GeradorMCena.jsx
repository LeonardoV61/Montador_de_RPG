import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft, Plus, Trash2, Grid, MapPin, Crosshair,
  Paintbrush, Eraser, ShieldAlert, Upload, Image as ImageIcon,
  Eye, EyeOff, Link2, Undo, MousePointer, Square, MinusCircle,
  Mountain, Compass
} from "lucide-react";
import GeradorMapa from "./GeradorMapa";
import styles from "./styles.GeradorMCena.module.css";

const TERRENOS_PADRAO = [
  { id: "grama", tipo: "piso", nome: "Grama / Superfície", cor: "#2d4a27", border: "#3b6133", imagem: null },
  { id: "pedra", tipo: "piso", nome: "Piso de Pedra", cor: "#8f8f8f", border: "#b5b5bd", imagem: null },
  { id: "agua", tipo: "piso", nome: "Água / Terreno Difícil", cor: "rgba(0, 102, 255, 0.5)", border: "#0066ff", imagem: null }
];

const TERRENO_BASE_SUPERFICIE = {
  id: "grama_base",
  tipo: "chao_base",
  nome: "Grama / Superfície",
  cor: "#2d4a27",
  border: "#3b6133"
};

const GRID_SUB_SIZE = 40;
const LOCAL_STORAGE_SUBCENAS_KEY = "subcenas_mapa_data";

export function obterEstiloFatia2x2(imagemUrl, rOffset, cOffset) {
  const posX = cOffset === 0 ? "0%" : "100%";
  const posY = rOffset === 0 ? "0%" : "100%";

  return {
    backgroundImage: `url(${imagemUrl})`,
    backgroundSize: "200% 200%",
    backgroundPosition: `${posX} ${posY}`,
    backgroundRepeat: "no-repeat"
  };
}

// Helper unificado para verificar se uma célula pertence a uma estrutura/sala
const celulaEhEstrutura = (cel) => {
  if (!cel) return false;
  if (cel.emEstrutura === true) return true;
  if (cel.tipo === "construcao") return true;
  if (cel.tipo === "piso" && cel.id !== "grama_base" && cel.paredesAbertas) return true;
  return false;
};

export default function GeradorMCena({
  hexSelecionado: hexInicial,
  gridHex,
  setGridHex,
  onVoltarMacro,
  onVoltarMapaSelecao
}) {
  const [hexFocado, setHexFocado] = useState(hexInicial || null);
  const [submapaAtivoId, setSubmapaAtivoId] = useState(null);

  const [modoSidebar, setModoSidebar] = useState("tatico");
  const [modoInteracao, setModoInteracao] = useState("selecao");

  const [exibirGrid, setExibirGrid] = useState(true);
  const [divisao, setDivisao] = useState(1);

  const [modoSelecaoAcao, setModoSelecaoAcao] = useState("desenhar");

  const [pincelAtivo, setPincelAtivo] = useState(true);
  const [borrachaAtiva, setBorrachaAtiva] = useState(false);
  const [tileSelecionado, setTileSelecionado] = useState(TERRENOS_PADRAO[0]);
  const [tilesCustomizados, setTilesCustomizados] = useState([]);

  const [isMouseDown, setIsMouseDown] = useState(false);
  const [selecaoAtiva, setSelecaoAtiva] = useState(new Set());

  const [arrastoPixelInicio, setArrastoPixelInicio] = useState(null);
  const [previewRectCells, setPreviewRectCells] = useState(null);
  const [hoverCell, setHoverCell] = useState(null);

  const isMouseDownRef = useRef(false);
  const previewRectCellsRef = useRef(null);
  const modoInteracaoRef = useRef(modoInteracao);
  const modoSelecaoAcaoRef = useRef(modoSelecaoAcao);
  const tileSelecionadoRef = useRef(tileSelecionado);
  const borrachaAtivaRef = useRef(borrachaAtiva);
  const gridHexRef = useRef(gridHex);
  const submapaAtivoIdRef = useRef(submapaAtivoId);

  const tileKey = hexFocado ? `${hexFocado.r}_${hexFocado.c}` : null;

  useEffect(() => {
    gridHexRef.current = gridHex;
  }, [gridHex]);

  useEffect(() => {
    submapaAtivoIdRef.current = submapaAtivoId;
  }, [submapaAtivoId]);

  useEffect(() => {
    if (hexInicial) {
      setHexFocado(hexInicial);
      if (hexInicial?.tile?.submaps?.length > 0) {
        setSubmapaAtivoId(hexInicial.tile.submaps[0].id);
      } else {
        setSubmapaAtivoId(null);
      }
    }
  }, [hexInicial]);

  useEffect(() => {
    if (!tileKey) return;

    const dadosArmazenados = localStorage.getItem(LOCAL_STORAGE_SUBCENAS_KEY);
    if (dadosArmazenados) {
      try {
        const mapaSubcenas = JSON.parse(dadosArmazenados);
        const submapsSalvos = mapaSubcenas[tileKey];

        if (submapsSalvos && Array.isArray(submapsSalvos)) {
          const { r, c } = hexFocado;
          setGridHex(prevGrid => {
            if (!Array.isArray(prevGrid)) return prevGrid;
            const novoGrid = [...prevGrid];
            if (novoGrid[r] && novoGrid[r][c]) {
              novoGrid[r] = [...novoGrid[r]];
              novoGrid[r][c] = { ...novoGrid[r][c], submaps: submapsSalvos };
            }
            return novoGrid;
          });
          if (submapsSalvos.length > 0 && !submapaAtivoIdRef.current) {
            setSubmapaAtivoId(submapsSalvos[0].id);
          }
        }
      } catch (err) {
        console.error("Erro ao carregar subcenas do localStorage:", err);
      }
    }
  }, [tileKey, setGridHex]);

  const atualizarSubmapasEGuardar = (rPos, cPos, novosSubmaps) => {
    setGridHex(prevGrid => {
      if (!Array.isArray(prevGrid)) return prevGrid;
      const novoGrid = [...prevGrid];
      if (novoGrid[rPos] && novoGrid[rPos][cPos]) {
        novoGrid[rPos] = [...novoGrid[rPos]];
        novoGrid[rPos][cPos] = { ...novoGrid[rPos][cPos], submaps: novosSubmaps };
      }
      return novoGrid;
    });

    const tKey = `${rPos}_${cPos}`;
    let mapaSubcenas = {};
    const dadosArmazenados = localStorage.getItem(LOCAL_STORAGE_SUBCENAS_KEY);
    if (dadosArmazenados) {
      try {
        mapaSubcenas = JSON.parse(dadosArmazenados);
      } catch (err) {
        console.error("Erro ao ler subcenas do localStorage:", err);
      }
    }

    mapaSubcenas[tKey] = novosSubmaps;
    localStorage.setItem(LOCAL_STORAGE_SUBCENAS_KEY, JSON.stringify(mapaSubcenas));
  };

  useEffect(() => { isMouseDownRef.current = isMouseDown; }, [isMouseDown]);
  useEffect(() => { previewRectCellsRef.current = previewRectCells; }, [previewRectCells]);
  useEffect(() => { modoInteracaoRef.current = modoInteracao; }, [modoInteracao]);
  useEffect(() => { modoSelecaoAcaoRef.current = modoSelecaoAcao; }, [modoSelecaoAcao]);
  useEffect(() => { tileSelecionadoRef.current = tileSelecionado; }, [tileSelecionado]);
  useEffect(() => { borrachaAtivaRef.current = borrachaAtiva; }, [borrachaAtiva]);

  const [historicoSelecao, setHistoricoSelecao] = useState([]);
  const [historicoPintura, setHistoricoPintura] = useState([]);

  const gridContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const bgInputRef = useRef(null);

  const stepSnap = divisao === 1 ? 2 : 1;

  const trocarModoInteracao = (novoModo) => {
    modoInteracaoRef.current = novoModo;
    setModoInteracao(novoModo);
    setIsMouseDown(false);
    isMouseDownRef.current = false;
    setPreviewRectCells(null);
    previewRectCellsRef.current = null;
    if (novoModo === "pintura") {
      setPincelAtivo(true);
      setBorrachaAtiva(false);
      borrachaAtivaRef.current = false;
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelecaoAtiva(new Set());
      if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        desfazerAcao();
      }
    };

    const handleGlobalMouseUp = () => {
      if (isMouseDownRef.current) {
        if (modoInteracaoRef.current === "selecao" && previewRectCellsRef.current) {
          confirmarSelecaoPreview(previewRectCellsRef.current);
        }
        setIsMouseDown(false);
        isMouseDownRef.current = false;
        setArrastoPixelInicio(null);
        setPreviewRectCells(null);
        previewRectCellsRef.current = null;

        if (modoInteracaoRef.current === "selecao") {
          setSelecaoAtiva(new Set());
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mouseup", handleGlobalMouseUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, [historicoSelecao, historicoPintura, gridHex, submapaAtivoId, hexFocado]);

  const criarMatrizInicial = (tamanho = GRID_SUB_SIZE, tipo = "subterraneo") => {
    return Array(tamanho).fill(null).map(() =>
      Array(tamanho).fill(null).map(() =>
        tipo === "superficie" ? { ...TERRENO_BASE_SUPERFICIE } : null
      )
    );
  };

  const desfazerAcao = () => {
    if (!hexFocado) return;

    if (modoInteracaoRef.current === "selecao") {
      if (historicoSelecao.length === 0) return;
      const ultimoEstado = historicoSelecao[historicoSelecao.length - 1];
      restaurarMatrizSubmapa(ultimoEstado.submapaId, ultimoEstado.matrixData);
      setSelecaoAtiva(ultimoEstado.selecaoAtiva ? new Set(ultimoEstado.selecaoAtiva) : new Set());
      setHistoricoSelecao(prev => prev.slice(0, -1));
    } else {
      if (historicoPintura.length === 0) return;
      const ultimoEstado = historicoPintura[historicoPintura.length - 1];
      restaurarMatrizSubmapa(ultimoEstado.submapaId, ultimoEstado.matrixData);
      setHistoricoPintura(prev => prev.slice(0, -1));
    }
  };

  const restaurarMatrizSubmapa = (subId, matrixData) => {
    const { r, c } = hexFocado;
    const submapasAtuais = gridHexRef.current?.[r]?.[c]?.submaps || [];

    const submapasAtualizados = submapasAtuais.map(s => {
      if (s.id === subId) return { ...s, matrixData };
      return s;
    });

    atualizarSubmapasEGuardar(r, c, submapasAtualizados);
  };

  if (!hexFocado) {
    return (
      <div className={styles.containerSelecaoMapa}>
        <div className={styles.headerSelecao}>
          <div className={styles.tituloHeader}>
            <Crosshair size={20} className={styles.iconDourado} />
            <div>
              <h3>Selecione um Hexágono do Mapa</h3>
              <p>Clique em qualquer célula para gerenciar ou editar submapas táticos.</p>
            </div>
          </div>
          {onVoltarMacro && (
            <button onClick={onVoltarMacro} className={styles.btnVoltarInline}>
              <ArrowLeft size={16} /> Voltar
            </button>
          )}
        </div>

        <div className={styles.areaMapaOficial}>
          <GeradorMapa
            gridHex={gridHex}
            setGridHex={setGridHex}
            modoSelecao={true}
            onSelectHex={(r, c, tile) => {
              setHexFocado({ r, c, tile });
              if (tile?.submaps && tile.submaps.length > 0) {
                setSubmapaAtivoId(tile.submaps[0].id);
              }
            }}
          />
        </div>
      </div>
    );
  }

  const { r, c, tile } = hexFocado;
  const tileAtualizado = gridHex?.[r]?.[c] || tile;
  const submapas = tileAtualizado?.submaps || [];

  const isTileEstruturaRestrita = (t) => {
    if (!t) return false;
    if (t.isMito || t.isBarreira) return false;

    const tipoNormalizado = String(t.tipo || "").toLowerCase();
    const categoriaNormalizada = String(t.categoria || "").toLowerCase();
    const subTipoNormalizado = String(t.subTipo || "").toLowerCase();

    return t.isHolding || tipoNormalizado === "holding" || categoriaNormalizada === "holding" || subTipoNormalizado === "holding" ||
           t.isLandmark || tipoNormalizado === "landmark" || categoriaNormalizada === "landmark" || subTipoNormalizado === "landmark" ||
           tipoNormalizado === "estrutura" || categoriaNormalizada === "estrutura";
  };

  const eTileEstruturaFixa = isTileEstruturaRestrita(tileAtualizado);
  const podeAlternarMapaBatalha = !eTileEstruturaFixa;

  const handleAdicionarSubmapa = () => {
    const novoId = `sub_${Date.now()}`;
    const tipoPadrao = "subterraneo";
    const novaMatriz = criarMatrizInicial(GRID_SUB_SIZE, tipoPadrao);

    const novoSubmapa = {
      id: novoId,
      nome: `Submapa ${submapas.length + 1}`,
      temMapaBatalha: true,
      tipoMapa: tipoPadrao,
      gridSize: GRID_SUB_SIZE,
      matrixData: novaMatriz,
      bgImage: null
    };

    const novosSubmaps = [...submapas, novoSubmapa];
    atualizarSubmapasEGuardar(r, c, novosSubmaps);
    setSubmapaAtivoId(novoId);
  };

  const handleRemoverSubmapa = (idParaRemover) => {
    const novosSubmaps = submapas.filter(s => s.id !== idParaRemover);
    atualizarSubmapasEGuardar(r, c, novosSubmaps);
    if (submapaAtivoId === idParaRemover) {
      setSubmapaAtivoId(novosSubmaps[0]?.id || null);
    }
  };

  const submapaAtual = submapas.find(s => s.id === submapaAtivoId) || submapas[0];
  const temMapaBatalhaAtivo = submapaAtual ? (submapaAtual.temMapaBatalha !== false || !podeAlternarMapaBatalha) : true;
  const tipoMapaAtual = submapaAtual?.tipoMapa || "subterraneo";

  const handleAlterarTipoMapa = (novoTipo) => {
    if (!submapaAtual || novoTipo === tipoMapaAtual) return;

    const matrizAntiga = getMatrizAtiva();
    const novaMatriz = criarMatrizInicial(GRID_SUB_SIZE, novoTipo);

    for (let row = 0; row < GRID_SUB_SIZE; row++) {
      for (let col = 0; col < GRID_SUB_SIZE; col++) {
        if (celulaEhEstrutura(matrizAntiga[row]?.[col])) {
          novaMatriz[row][col] = {
            ...matrizAntiga[row][col],
            emEstrutura: true
          };
        }
      }
    }

    const submapasAtualizados = submapas.map(s => {
      if (s.id === submapaAtual.id) {
        return { ...s, tipoMapa: novoTipo, matrixData: novaMatriz };
      }
      return s;
    });

    atualizarSubmapasEGuardar(r, c, submapasAtualizados);
  };

  const handleUploadBgImage = (e) => {
    const file = e.target.files[0];
    if (!file || !submapaAtual) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const submapasAtualizados = submapas.map(s => {
        if (s.id === submapaAtual.id) return { ...s, bgImage: event.target.result };
        return s;
      });

      atualizarSubmapasEGuardar(r, c, submapasAtualizados);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadTile = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const novoTile = {
          id: `custom_${Date.now()}_${Math.random()}`,
          tipo: "piso",
          nome: file.name.split('.')[0],
          cor: "transparent",
          border: "#e5b842",
          imagem: event.target.result
        };
        setTilesCustomizados(prev => [...prev, novoTile]);
        setTileSelecionado(novoTile);
      };
      reader.readAsDataURL(file);
    });
  };

  const getMatrizAtiva = () => {
    if (!submapaAtual) return criarMatrizInicial(GRID_SUB_SIZE, tipoMapaAtual);
    const m = submapaAtual.matrixData;
    if (!m) return criarMatrizInicial(GRID_SUB_SIZE, tipoMapaAtual);
    return JSON.parse(JSON.stringify(m));
  };

  const handleMudarDivisao = (novaDivisao) => {
    if (novaDivisao === divisao) return;
    setDivisao(novaDivisao);
  };

  const chaveCel = (row, col) => `${row}-${col}`;

  const obterSubCelulaSnap = (e, containerRef, step) => {
    if (!containerRef.current) return { r: 0, c: 0 };
    const rect = containerRef.current.getBoundingClientRect();

    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

    const cellWidthPx = rect.width / GRID_SUB_SIZE;
    const cellHeightPx = rect.height / GRID_SUB_SIZE;

    const rawCol = Math.min(GRID_SUB_SIZE - 1, Math.floor(x / cellWidthPx));
    const rawRow = Math.min(GRID_SUB_SIZE - 1, Math.floor(y / cellHeightPx));

    const snappedCol = Math.floor(rawCol / step) * step;
    const snappedRow = Math.floor(rawRow / step) * step;

    return { r: snappedRow, c: snappedCol };
  };

  const aplicarSelecao = (novasCelulasSet) => {
    if (!submapaAtual) return;
    const matrizAtual = getMatrizAtiva();

    setHistoricoSelecao(prev => [
      ...prev,
      {
        submapaId: submapaAtual.id,
        matrixData: JSON.parse(JSON.stringify(matrizAtual)),
        selecaoAtiva: Array.from(selecaoAtiva)
      }
    ]);

    const proximaSelecao = new Set(selecaoAtiva);
    const acaoAtual = modoSelecaoAcaoRef.current;

    if (acaoAtual === "desenhar") {
      const grupoAcaoId = `regiao_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

      const celulasIntersecao = new Set();
      novasCelulasSet.forEach(chave => {
        const [row, col] = chave.split("-").map(Number);
        if (matrizAtual[row]?.[col] !== undefined && celulaEhEstrutura(matrizAtual[row][col])) {
          celulasIntersecao.add(chave);
        }
      });

      const houveIntersecao = celulasIntersecao.size > 0;
      const celulasProcessadas = [];

      novasCelulasSet.forEach(chave => {
        const [row, col] = chave.split("-").map(Number);
        if (matrizAtual[row]?.[col] === undefined) return;

        proximaSelecao.add(chave);

        const celulaExistente = matrizAtual[row][col];
        const jaEraEstrutura = celulaEhEstrutura(celulaExistente);

        if (jaEraEstrutura) {
          matrizAtual[row][col] = {
            ...celulaExistente,
            emEstrutura: true,
            paredesAbertas: celulaExistente.paredesAbertas || { cima: false, baixo: false, esquerda: false, direita: false }
          };
        } else {
          matrizAtual[row][col] = {
            emEstrutura: true,
            tipo: "construcao",
            idRegiao: grupoAcaoId,
            grupoAcaoId,
            isConector: celulaExistente?.isConector || false,
            paredesAbertas: { cima: false, baixo: false, esquerda: false, direita: false },
            cor: "transparent",
            imagem: null,
            fatiaPos: null
          };
        }

        celulasProcessadas.push({ row, col, chave, jaEraEstrutura });
      });

      celulasProcessadas.forEach(({ row, col, chave, jaEraEstrutura }) => {
        const celAtual = matrizAtual[row][col];

        const avaliarConexao = (vRow, vCol, dirAtual, dirVizinho) => {
          if (vRow < 0 || vRow >= GRID_SUB_SIZE || vCol < 0 || vCol >= GRID_SUB_SIZE) return;
          const vChave = chaveCel(vRow, vCol);
          const vizinho = matrizAtual[vRow]?.[vCol];
          if (!celulaEhEstrutura(vizinho)) return;

          const vizinhoJaEraEstrutura = celulaEhEstrutura(
            celulasIntersecao.has(vChave) || !novasCelulasSet.has(vChave)
          );

          const ambosNaNovaSelecao = novasCelulasSet.has(chave) && novasCelulasSet.has(vChave);
          const ambosNaIntersecao = houveIntersecao && celulasIntersecao.has(chave) && celulasIntersecao.has(vChave);
          const novaEncostandoNaIntersecao = houveIntersecao && !jaEraEstrutura && celulasIntersecao.has(vChave);
          const intersecaoEncostandoNaNova = houveIntersecao && jaEraEstrutura && novasCelulasSet.has(vChave) && !celulasIntersecao.has(vChave);

          const deveUnir = houveIntersecao
            ? (ambosNaIntersecao || novaEncostandoNaIntersecao || intersecaoEncostandoNaNova || (ambosNaNovaSelecao && !jaEraEstrutura && !vizinhoJaEraEstrutura))
            : (ambosNaNovaSelecao && !jaEraEstrutura && !vizinhoJaEraEstrutura);

          if (deveUnir) {
            celAtual.paredesAbertas[dirAtual] = true;
            if (!vizinho.paredesAbertas) {
              vizinho.paredesAbertas = { cima: false, baixo: false, esquerda: false, direita: false };
            }
            vizinho.paredesAbertas[dirVizinho] = true;
          }
        };

        avaliarConexao(row - 1, col, "cima", "baixo");
        avaliarConexao(row + 1, col, "baixo", "cima");
        avaliarConexao(row, col - 1, "esquerda", "direita");
        avaliarConexao(row, col + 1, "direita", "esquerda");
      });

    } else {
      novasCelulasSet.forEach(chave => {
        proximaSelecao.delete(chave);
        const [row, col] = chave.split("-").map(Number);
        if (matrizAtual[row]?.[col] === undefined) return;

        if (tipoMapaAtual === "superficie") {
          matrizAtual[row][col] = { ...TERRENO_BASE_SUPERFICIE };
        } else {
          matrizAtual[row][col] = null;
        }

        if (row - 1 >= 0 && matrizAtual[row - 1][col]?.paredesAbertas) {
          matrizAtual[row - 1][col].paredesAbertas.baixo = false;
        }
        if (row + 1 < GRID_SUB_SIZE && matrizAtual[row + 1][col]?.paredesAbertas) {
          matrizAtual[row + 1][col].paredesAbertas.cima = false;
        }
        if (col - 1 >= 0 && matrizAtual[row][col - 1]?.paredesAbertas) {
          matrizAtual[row][col - 1].paredesAbertas.direita = false;
        }
        if (col + 1 < GRID_SUB_SIZE && matrizAtual[row][col + 1]?.paredesAbertas) {
          matrizAtual[row][col + 1].paredesAbertas.esquerda = false;
        }
      });
    }

    atualizarMatrizGlobal(matrizAtual);
    setSelecaoAtiva(proximaSelecao);
  };

  const pintarPontoPixelArt = (celula) => {
    if (!submapaAtual) return;

    const baseR = celula.r;
    const baseC = celula.c;

    const matrizAtual = getMatrizAtiva();
    let alterouAlguma = false;

    const tileAtual = tileSelecionadoRef.current || TERRENOS_PADRAO[0];
    const usandoBorracha = borrachaAtivaRef.current;
    const ehTileCustomizadoComImagem = !usandoBorracha && Boolean(tileAtual?.imagem);

    const idBlocoUnico = `bloco_2x2_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;

    for (let rOffset = 0; rOffset < 2; rOffset++) {
      for (let cOffset = 0; cOffset < 2; cOffset++) {
        const rSub = baseR + rOffset;
        const cSub = baseC + cOffset;

        if (rSub >= 0 && rSub < GRID_SUB_SIZE && cSub >= 0 && cSub < GRID_SUB_SIZE) {
          const celulaAntiga = matrizAtual[rSub]?.[cSub];
          const ehEstrutura = celulaEhEstrutura(celulaAntiga);

          const podePintar = tipoMapaAtual === "superficie" || ehEstrutura;

          if (podePintar) {
            if (usandoBorracha) {
              if (tipoMapaAtual === "superficie") {
                matrizAtual[rSub][cSub] = ehEstrutura
                  ? { ...celulaAntiga, emEstrutura: true, cor: "transparent", imagem: null, fatiaPos: null, bloco2x2Id: null }
                  : { ...TERRENO_BASE_SUPERFICIE };
              } else {
                matrizAtual[rSub][cSub] = {
                  ...celulaAntiga,
                  emEstrutura: true,
                  cor: "transparent",
                  imagem: null,
                  fatiaPos: null,
                  bloco2x2Id: null
                };
              }
              alterouAlguma = true;
            } else {
              matrizAtual[rSub][cSub] = {
                ...(celulaAntiga || {}),
                ...tileAtual,
                emEstrutura: ehEstrutura,
                paredesAbertas: celulaAntiga?.paredesAbertas,
                idRegiao: celulaAntiga?.idRegiao,
                isConector: celulaAntiga?.isConector || false,
                bloco2x2Id: ehTileCustomizadoComImagem ? idBlocoUnico : null,
                fatiaPos: ehTileCustomizadoComImagem ? { rOffset, cOffset } : null
              };
              alterouAlguma = true;
            }
          }
        }
      }
    }

    if (alterouAlguma) {
      setHistoricoPintura(prev => [
        ...prev,
        { submapaId: submapaAtual.id, matrixData: JSON.parse(JSON.stringify(matrizAtual)) }
      ]);
      atualizarMatrizGlobal(matrizAtual);
    }
  };

  const iniciarArrasto = (e) => {
    if (!isModoTatico || !gridContainerRef.current) return;

    const celula = obterSubCelulaSnap(e, gridContainerRef, stepSnap);
    setIsMouseDown(true);
    isMouseDownRef.current = true;

    if (modoInteracaoRef.current === "selecao") {
      setArrastoPixelInicio(celula);
      const rect = {
        rMin: celula.r,
        rMax: celula.r + stepSnap - 1,
        cMin: celula.c,
        cMax: celula.c + stepSnap - 1
      };
      setPreviewRectCells(rect);
      previewRectCellsRef.current = rect;
    } else {
      pintarPontoPixelArt(celula);
    }
  };

  const atualizarArrasto = (e) => {
    if (!isModoTatico || !gridContainerRef.current) return;

    const celulaAtual = obterSubCelulaSnap(e, gridContainerRef, stepSnap);
    setHoverCell(celulaAtual);

    if (isMouseDownRef.current) {
      if (modoInteracaoRef.current === "selecao" && arrastoPixelInicio) {
        const rMin = Math.min(arrastoPixelInicio.r, celulaAtual.r);
        const rMax = Math.max(arrastoPixelInicio.r, celulaAtual.r) + (stepSnap - 1);
        const cMin = Math.min(arrastoPixelInicio.c, celulaAtual.c);
        const cMax = Math.max(arrastoPixelInicio.c, celulaAtual.c) + (stepSnap - 1);

        const rect = { rMin, rMax, cMin, cMax };
        setPreviewRectCells(rect);
        previewRectCellsRef.current = rect;
      } else if (modoInteracaoRef.current === "pintura") {
        pintarPontoPixelArt(celulaAtual);
      }
    }
  };

  const confirmarSelecaoPreview = (rectTarget) => {
    const rect = rectTarget || previewRectCellsRef.current;
    if (!rect) return;

    const { rMin, rMax, cMin, cMax } = rect;
    const retangulo = new Set();

    for (let row = rMin; row <= rMax; row++) {
      for (let col = cMin; col <= cMax; col++) {
        retangulo.add(chaveCel(row, col));
      }
    }

    aplicarSelecao(retangulo);
  };

  const gerarSegmentosContorno = () => {
    const segmentos = [];
    selecaoAtiva.forEach(chave => {
      const [row, col] = chave.split("-").map(Number);
      const temCima = selecaoAtiva.has(chaveCel(row - 1, col));
      const temBaixo = selecaoAtiva.has(chaveCel(row + 1, col));
      const temEsquerda = selecaoAtiva.has(chaveCel(row, col - 1));
      const temDireita = selecaoAtiva.has(chaveCel(row, col + 1));

      if (!temCima) segmentos.push([col, row, col + 1, row]);
      if (!temBaixo) segmentos.push([col, row + 1, col + 1, row + 1]);
      if (!temEsquerda) segmentos.push([col, row, col, row + 1]);
      if (!temDireita) segmentos.push([col + 1, row, col + 1, row + 1]);
    });
    return segmentos;
  };

  const gerarSegmentosContornoMapa = (matriz) => {
    const segmentos = [];
    const tamanho = matriz.length;

    for (let row = 0; row < tamanho; row++) {
      for (let col = 0; col < tamanho; col++) {
        const celulaAtual = matriz[row]?.[col];
        if (!celulaEhEstrutura(celulaAtual)) continue;

        const vizinhoCima = matriz[row - 1]?.[col];
        if (!celulaEhEstrutura(vizinhoCima) || !celulaAtual.paredesAbertas?.cima) {
          segmentos.push([col, row, col + 1, row]);
        }

        const vizinhoBaixo = matriz[row + 1]?.[col];
        if (!celulaEhEstrutura(vizinhoBaixo) || !celulaAtual.paredesAbertas?.baixo) {
          segmentos.push([col, row + 1, col + 1, row + 1]);
        }

        const vizinhoEsquerda = matriz[row]?.[col - 1];
        if (!celulaEhEstrutura(vizinhoEsquerda) || !celulaAtual.paredesAbertas?.esquerda) {
          segmentos.push([col, row, col, row + 1]);
        }

        const vizinhoDireita = matriz[row]?.[col + 1];
        if (!celulaEhEstrutura(vizinhoDireita) || !celulaAtual.paredesAbertas?.direita) {
          segmentos.push([col + 1, row, col + 1, row + 1]);
        }
      }
    }
    return segmentos;
  };

  const atualizarMatrizGlobal = (novaMatriz) => {
    const submapasAtualizados = submapas.map(s => {
      if (s.id === submapaAtual.id) return { ...s, matrixData: novaMatriz, gridSize: GRID_SUB_SIZE };
      return s;
    });

    atualizarSubmapasEGuardar(r, c, submapasAtualizados);
  };

  const isModoTatico = temMapaBatalhaAtivo && modoSidebar === 'tatico';
  const matrizRender = getMatrizAtiva();
  const renderizarGrid = isModoTatico ? true : (temMapaBatalhaAtivo && exibirGrid);

  return (
    <div className={styles.containerMicro}>
      {/* Topo Nav */}
      <div className={styles.topInfo}>
        <button
          onClick={() => {
            setHexFocado(null);
            if (typeof onVoltarMapaSelecao === "function") {
              onVoltarMapaSelecao();
            }
          }}
          className={styles.btnVoltarInline}
        >
          <ArrowLeft size={16} /> Voltar ao Mapa
        </button>
        <div className={styles.detalhesHex}>
          <MapPin size={18} className={styles.pinIcon} />
          <span>Hexágono <strong>({r + 1}, {c + 1})</strong></span>
        </div>

        <div className={styles.tabsList}>
          {submapas.map((sub, idx) => (
            <div
              key={sub.id}
              className={`${styles.subTab} ${sub.id === (submapaAtivoId || submapas[0]?.id) ? styles.subTabAtiva : ""}`}
              onClick={() => setSubmapaAtivoId(sub.id)}
            >
              <Grid size={14} />
              <span>{sub.nome || `Submapa ${idx + 1}`}</span>
              <button
                className={styles.btnTrash}
                onClick={(e) => { e.stopPropagation(); handleRemoverSubmapa(sub.id); }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          <button onClick={handleAdicionarSubmapa} className={styles.btnAddSlot}>
            <Plus size={14} /> Criar Novo Submapa
          </button>
        </div>
      </div>

      <div className={styles.editorMainLayout}>
        {submapas.length === 0 ? (
          <div className={styles.narrativaBox}>
            <ShieldAlert size={36} className={styles.iconDourado} />
            <h4>Modo Ilustrativo / Narrativo</h4>
            <p>Este hexágono não possui submapas táticos.</p>
            <button onClick={handleAdicionarSubmapa} className={styles.btnCriarPrimeiro}>
              <Plus size={16} /> Gerar 1º Submapa Tático
            </button>
          </div>
        ) : (
          <div className={styles.painelComSidebar}>
            {/* Sidebar */}
            <aside className={styles.sidebarEditor}>
              {/* Habilitar/Desabilitar Mapa de Batalha */}
              {podeAlternarMapaBatalha && submapaAtual && (
                <div className={styles.secaoSidebar} style={{ marginBottom: "12px", paddingBottom: "12px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                    <span className={styles.tituloSecao} style={{ margin: 0, fontSize: "12px" }}>Mapa de Batalha:</span>
                    <button
                      className={`${styles.btnToolLateral} ${temMapaBatalhaAtivo ? styles.toolAtiva : ''}`}
                      style={{ padding: "4px 8px", width: "auto", fontSize: "11px", margin: 0 }}
                      onClick={() => {
                        const novoStatus = !temMapaBatalhaAtivo;
                        const submapasAtualizados = submapas.map(s => {
                          if (s.id === submapaAtual.id) return { ...s, temMapaBatalha: novoStatus };
                          return s;
                        });

                        if (!novoStatus) setModoSidebar('ilustrativo');
                        else setModoSidebar('tatico');

                        atualizarSubmapasEGuardar(r, c, submapasAtualizados);
                      }}
                    >
                      {temMapaBatalhaAtivo ? "Habilitado" : "Desabilitado"}
                    </button>
                  </div>
                </div>
              )}

              {/* Submenu de Modos Visualização */}
              <div className={styles.submenuAreaRosa}>
                {temMapaBatalhaAtivo && (
                  <button
                    className={`${styles.btnSubmenu} ${modoSidebar === 'tatico' ? styles.btnSubmenuAtivo : ''}`}
                    onClick={() => setModoSidebar('tatico')}
                  >
                    <Grid size={14} /> Mapa Batalha
                  </button>
                )}
                <button
                  className={`${styles.btnSubmenu} ${modoSidebar === 'ilustrativo' || !temMapaBatalhaAtivo ? styles.btnSubmenuAtivo : ''}`}
                  onClick={() => setModoSidebar('ilustrativo')}
                >
                  <ImageIcon size={14} /> Fundo da Cena
                </button>
              </div>

              {isModoTatico ? (
                <>
                  {/* SELETOR: TIPO DE MAPA */}
                  <div className={styles.secaoSidebar}>
                    <span className={styles.tituloSecao}>Tipo de Mapa</span>
                    <div className={styles.submenuAreaRosa}>
                      <button
                        className={`${styles.btnSubmenu} ${tipoMapaAtual === 'subterraneo' ? styles.btnSubmenuAtivo : ''}`}
                        onClick={() => handleAlterarTipoMapa('subterraneo')}
                      >
                        <Compass size={14} /> Subterrâneo
                      </button>
                      <button
                        className={`${styles.btnSubmenu} ${tipoMapaAtual === 'superficie' ? styles.btnSubmenuAtivo : ''}`}
                        onClick={() => handleAlterarTipoMapa('superficie')}
                      >
                        <Mountain size={14} /> Superfície
                      </button>
                    </div>
                  </div>

                  {/* MODO DO EDITOR */}
                  <div className={styles.secaoSidebar}>
                    <span className={styles.tituloSecao}>Modo do Editor</span>
                    <div className={styles.submenuAreaRosa}>
                      <button
                        className={`${styles.btnSubmenu} ${modoInteracao === 'selecao' ? styles.btnSubmenuAtivo : ''}`}
                        onClick={() => trocarModoInteracao('selecao')}
                      >
                        <MousePointer size={14} /> Seleção
                      </button>
                      <button
                        className={`${styles.btnSubmenu} ${modoInteracao === 'pintura' ? styles.btnSubmenuAtivo : ''}`}
                        onClick={() => trocarModoInteracao('pintura')}
                      >
                        <Paintbrush size={14} /> Pintura
                      </button>
                    </div>
                  </div>

                  {modoInteracao === 'selecao' && (
                    <>
                      <div className={styles.secaoSidebar}>
                        <span className={styles.tituloSecao}>Ação da Seleção</span>
                        <div className={styles.grupoFerramentasVertical} style={{ flexDirection: "row" }}>
                          <button
                            className={`${styles.btnToolLateral} ${modoSelecaoAcao === 'desenhar' ? styles.toolAtiva : ''}`}
                            style={{ flex: 1, justifyContent: "center" }}
                            onClick={() => {
                              setModoSelecaoAcao('desenhar');
                              modoSelecaoAcaoRef.current = 'desenhar';
                            }}
                          >
                            <Square size={14} style={{ marginRight: 4 }} /> Desenhar
                          </button>
                          <button
                            className={`${styles.btnToolLateral} ${modoSelecaoAcao === 'apagar' ? styles.toolAtiva : ''}`}
                            style={{ flex: 1, justifyContent: "center" }}
                            onClick={() => {
                              setModoSelecaoAcao('apagar');
                              modoSelecaoAcaoRef.current = 'apagar';
                            }}
                          >
                            <MinusCircle size={14} style={{ marginRight: 4 }} /> Apagar
                          </button>
                        </div>
                      </div>

                      <div className={styles.secaoSidebar}>
                        <span className={styles.tituloSecao}>Divisão</span>
                        <div className={styles.grupoFerramentasVertical} style={{ flexDirection: "row" }}>
                          <button
                            className={`${styles.btnToolLateral} ${divisao === 1 ? styles.toolAtiva : ''}`}
                            style={{ flex: 1, justifyContent: "center" }}
                            onClick={() => handleMudarDivisao(1)}
                          >
                            1/1
                          </button>
                          <button
                            className={`${styles.btnToolLateral} ${divisao === 2 ? styles.toolAtiva : ''}`}
                            style={{ flex: 1, justifyContent: "center" }}
                            onClick={() => handleMudarDivisao(2)}
                          >
                            1/2
                          </button>
                        </div>

                        <button
                          className={styles.btnToolLateral}
                          style={{ marginTop: "10px", width: "100%", opacity: historicoSelecao.length === 0 ? 0.5 : 1 }}
                          onClick={desfazerAcao}
                          disabled={historicoSelecao.length === 0}
                          title="Desfazer Seleção (Ctrl + Z)"
                        >
                          <Undo size={14} />
                          <span>Desfazer Seleção</span>
                        </button>
                      </div>
                    </>
                  )}

                  {modoInteracao === 'pintura' && (
                    <>
                      <div className={styles.secaoSidebar}>
                        <span className={styles.tituloSecao}>Ferramentas de Pintura</span>
                        <div className={styles.grupoFerramentasVertical}>
                          <button
                            className={`${styles.btnToolLateral} ${pincelAtivo ? styles.toolAtiva : ''}`}
                            onClick={() => {
                              setPincelAtivo(true);
                              setBorrachaAtiva(false);
                              borrachaAtivaRef.current = false;
                            }}
                          >
                            <Paintbrush size={16} /> Pincel
                          </button>
                          <button
                            className={`${styles.btnToolLateral} ${borrachaAtiva ? styles.toolAtiva : ''}`}
                            onClick={() => {
                              setBorrachaAtiva(true);
                              setPincelAtivo(false);
                              borrachaAtivaRef.current = true;
                            }}
                          >
                            <Eraser size={16} /> Borracha
                          </button>

                          <button
                            className={styles.btnToolLateral}
                            style={{ marginTop: "4px", width: "100%", opacity: historicoPintura.length === 0 ? 0.5 : 1 }}
                            onClick={desfazerAcao}
                            disabled={historicoPintura.length === 0}
                            title="Desfazer Pintura (Ctrl + Z)"
                          >
                            <Undo size={14} />
                            <span>Desfazer Pintura</span>
                          </button>
                        </div>
                      </div>

                      <div className={styles.secaoSidebar}>
                        <span className={styles.tituloSecao}>Elementos Padrão</span>
                        <div className={styles.gridPredefinicoes}>
                          {TERRENOS_PADRAO.map((tipo) => (
                            <div
                              key={tipo.id}
                              className={`${styles.cardPredefinicao} ${tileSelecionado?.id === tipo.id && pincelAtivo ? styles.cardAtivo : ''}`}
                              onClick={() => {
                                setTileSelecionado(tipo);
                                tileSelecionadoRef.current = tipo;
                                setPincelAtivo(true);
                                setBorrachaAtiva(false);
                                borrachaAtivaRef.current = false;
                              }}
                            >
                              <div className={styles.previewPiso} style={{ backgroundColor: tipo.cor, borderColor: tipo.border }} />
                              <span>{tipo.nome}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className={styles.secaoSidebar}>
                        <div className={styles.headerSecaoUpload}>
                          <span className={styles.tituloSecao}>Tiles Personalizados</span>
                          <button className={styles.btnUploadInline} onClick={() => fileInputRef.current?.click()}>
                            <Upload size={12} /> Add
                          </button>
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleUploadTile}
                            accept="image/*"
                            multiple
                            style={{ display: "none" }}
                          />
                        </div>

                        <div className={styles.gridPredefinicoes}>
                          {tilesCustomizados.length === 0 ? (
                            <div className={styles.emptyUploadBox} onClick={() => fileInputRef.current?.click()}>
                              <ImageIcon size={20} />
                              <span>Importar seus Tiles</span>
                            </div>
                          ) : (
                            tilesCustomizados.map((tipo) => (
                              <div
                                key={tipo.id}
                                className={`${styles.cardPredefinicao} ${tileSelecionado?.id === tipo.id && pincelAtivo ? styles.cardAtivo : ''}`}
                                onClick={() => {
                                  setTileSelecionado(tipo);
                                  tileSelecionadoRef.current = tipo;
                                  setPincelAtivo(true);
                                  setBorrachaAtiva(false);
                                  borrachaAtivaRef.current = false;
                                }}
                              >
                                <img src={tipo.imagem} alt={tipo.nome} className={styles.previewImagemTile} />
                                <span>{tipo.nome}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className={styles.secaoSidebar}>
                  {temMapaBatalhaAtivo && (
                    <div className={styles.secaoToggleGrid} style={{ marginBottom: "16px" }}>
                      <button
                        className={`${styles.btnToggleGrid} ${exibirGrid ? styles.gridAtivo : ''}`}
                        style={{ width: "100%" }}
                        onClick={() => setExibirGrid(!exibirGrid)}
                      >
                        {exibirGrid ? <Eye size={14} /> : <EyeOff size={14} />}
                        <span>{exibirGrid ? "Ocultar Grid" : "Exibir Grid"}</span>
                      </button>
                    </div>
                  )}

                  <span className={styles.tituloSecao}>Imagem de Fundo da Cena</span>
                  <p className={styles.subtextoInfo}>Adicione uma ilustração de cenário para servir de fundo da mesa.</p>

                  <button className={styles.btnUploadGrande} onClick={() => bgInputRef.current?.click()}>
                    <Upload size={18} /> Selecionar Imagem de Fundo
                  </button>
                  <input
                    type="file"
                    ref={bgInputRef}
                    onChange={handleUploadBgImage}
                    accept="image/*"
                    style={{ display: "none" }}
                  />

                  {submapaAtual?.bgImage && (
                    <div className={styles.previewBgBox}>
                      <img src={submapaAtual.bgImage} alt="Fundo da Cena" className={styles.imgBgPreview} />
                      <button
                        className={styles.btnRemoverBg}
                        onClick={() => {
                          const submapasAtualizados = submapas.map(s => {
                            if (s.id === submapaAtual.id) return { ...s, bgImage: null };
                            return s;
                          });
                          atualizarSubmapasEGuardar(r, c, submapasAtualizados);
                        }}
                      >
                        <Trash2 size={14} /> Remover Imagem
                      </button>
                    </div>
                  )}
                </div>
              )}
            </aside>

            {/* Viewport Principal */}
            <main
              className={`${styles.viewportGridTatico} ${isModoTatico ? styles.modoEdicaoAtivo : styles.modoPreviewAtivo}`}
              onMouseLeave={() => setHoverCell(null)}
            >
              {submapaAtual?.bgImage && (
                <div
                  className={styles.fundoCenaCompleto}
                  style={{ backgroundImage: `url(${submapaAtual.bgImage})` }}
                />
              )}

              {/* EXIBIÇÃO DO CANVAS DO GRID */}
              {renderizarGrid && (
                <div className={`${styles.canvasContainerDungeon} ${divisao === 1 ? styles.mapaSubterraneo : styles.mapaSuperficie}`}>
                  <div className={styles.wrapperQuadrado}>
                    <div
                      ref={gridContainerRef}
                      className={styles.gridCanvas}
                      style={{
                        gridTemplateColumns: `repeat(${GRID_SUB_SIZE}, 1fr)`,
                        gridTemplateRows: `repeat(${GRID_SUB_SIZE}, 1fr)`,
                        position: "relative"
                      }}
                      onMouseDown={iniciarArrasto}
                      onMouseMove={atualizarArrasto}
                    >
                      {matrizRender.map((linha, lIdx) =>
                        linha.map((celulaData, cIdx) => {
                          let estiloCelula = {
                            backgroundColor: celulaData?.cor || "transparent"
                          };

                          if (celulaData?.imagem && celulaData?.fatiaPos) {
                            const { rOffset, cOffset } = celulaData.fatiaPos;
                            estiloCelula = {
                              ...estiloCelula,
                              ...obterEstiloFatia2x2(celulaData.imagem, rOffset, cOffset)
                            };
                          } else if (celulaData?.imagem) {
                            estiloCelula.backgroundImage = `url(${celulaData.imagem})`;
                            estiloCelula.backgroundSize = "cover";
                          }

                          return (
                            <div
                              key={`${lIdx}-${cIdx}`}
                              className={styles.celulaTatica}
                              style={estiloCelula}
                            >
                              {celulaData?.isConector && (
                                <div className={styles.iconeConectorEdicao} title="Ponto de Conexão">
                                  <Link2 size={12} />
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}

                      {/* GRID ESTÉTICO DINÂMICO */}
                      <svg
                        viewBox={`0 0 ${GRID_SUB_SIZE} ${GRID_SUB_SIZE}`}
                        preserveAspectRatio="none"
                        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
                      >
                        {divisao === 2 && Array.from({ length: GRID_SUB_SIZE - 1 }).map((_, i) => {
                          const pos = i + 1;
                          if (pos % 2 === 0) return null;
                          return (
                            <React.Fragment key={`subline-${pos}`}>
                              <line
                                x1={pos} y1={0} x2={pos} y2={GRID_SUB_SIZE}
                                stroke="rgba(255, 255, 255, 0.25)"
                                strokeWidth={1}
                                vectorEffect="non-scaling-stroke"
                              />
                              <line
                                x1={0} y1={pos} x2={GRID_SUB_SIZE} y2={pos}
                                stroke="rgba(255, 255, 255, 0.25)"
                                strokeWidth={1}
                                vectorEffect="non-scaling-stroke"
                              />
                            </React.Fragment>
                          );
                        })}

                        {Array.from({ length: GRID_SUB_SIZE / 2 - 1 }).map((_, i) => {
                          const pos = (i + 1) * 2;
                          return (
                            <React.Fragment key={`mainline-${pos}`}>
                              <line
                                x1={pos} y1={0} x2={pos} y2={GRID_SUB_SIZE}
                                stroke="rgba(255, 255, 255, 0.5)"
                                strokeWidth={1.5}
                                vectorEffect="non-scaling-stroke"
                              />
                              <line
                                x1={0} y1={pos} x2={GRID_SUB_SIZE} y2={pos}
                                stroke="rgba(255, 255, 255, 0.5)"
                                strokeWidth={1.5}
                                vectorEffect="non-scaling-stroke"
                              />
                            </React.Fragment>
                          );
                        })}

                        {/* Paredes / Contornos da Estrutura */}
                        {gerarSegmentosContornoMapa(matrizRender).map(([x1, y1, x2, y2], idx) => (
                          <line
                            key={idx}
                            x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke="#e8e8ec"
                            strokeWidth={2.5}
                            vectorEffect="non-scaling-stroke"
                            strokeLinecap="round"
                          />
                        ))}
                      </svg>

                      {/* Contorno da seleção confirmada */}
                      {selecaoAtiva.size > 0 && (
                        <svg
                          viewBox={`0 0 ${GRID_SUB_SIZE} ${GRID_SUB_SIZE}`}
                          preserveAspectRatio="none"
                          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
                        >
                          {[...selecaoAtiva].map(chave => {
                            const [row, col] = chave.split("-").map(Number);
                            return (
                              <rect
                                key={chave}
                                x={col} y={row} width={1} height={1}
                                fill="rgba(80, 200, 255, 0.22)"
                                stroke="none"
                              />
                            );
                          })}
                          {gerarSegmentosContorno().map(([x1, y1, x2, y2], idx) => (
                            <line
                              key={idx}
                              x1={x1} y1={y1} x2={x2} y2={y2}
                              stroke="#50c8ff"
                              strokeWidth={2}
                              vectorEffect="non-scaling-stroke"
                              strokeLinecap="square"
                            />
                          ))}
                        </svg>
                      )}

                      {/* Hover / Cursor */}
                      {hoverCell && !isMouseDown && isModoTatico && (
                        <div
                          style={{
                            position: "absolute",
                            left: `${(hoverCell.c / GRID_SUB_SIZE) * 100}%`,
                            top: `${(hoverCell.r / GRID_SUB_SIZE) * 100}%`,
                            width: `${(stepSnap / GRID_SUB_SIZE) * 100}%`,
                            height: `${(stepSnap / GRID_SUB_SIZE) * 100}%`,
                            backgroundColor: "rgba(255, 255, 255, 0.12)",
                            border: "1.5px dashed rgba(255, 255, 255, 0.6)",
                            boxSizing: "border-box",
                            pointerEvents: "none",
                            zIndex: 8
                          }}
                        />
                      )}

                      {/* Retângulo de Seleção */}
                      {previewRectCells && isMouseDown && modoInteracao === "selecao" && (
                        <div
                          style={{
                            position: "absolute",
                            left: `${(previewRectCells.cMin / GRID_SUB_SIZE) * 100}%`,
                            top: `${(previewRectCells.rMin / GRID_SUB_SIZE) * 100}%`,
                            width: `${((previewRectCells.cMax - previewRectCells.cMin + 1) / GRID_SUB_SIZE) * 100}%`,
                            height: `${((previewRectCells.rMax - previewRectCells.rMin + 1) / GRID_SUB_SIZE) * 100}%`,
                            background: modoSelecaoAcao === "apagar"
                              ? "rgba(255, 80, 80, 0.25)"
                              : "rgba(80, 200, 255, 0.25)",
                            border: `2px solid ${
                              modoSelecaoAcao === "apagar" ? "#ff5050" : "#50c8ff"
                            }`,
                            pointerEvents: "none",
                            zIndex: 10
                          }}
                        >
                          <span
                            style={{
                              position: "absolute",
                              top: -24,
                              right: 0,
                              background: "rgba(20, 20, 25, 0.85)",
                              color: "#ffffff",
                              fontSize: "10px",
                              fontFamily: "monospace",
                              padding: "2px 6px",
                              borderRadius: "3px",
                              whiteSpace: "nowrap"
                            }}
                          >
                            {((previewRectCells.cMax - previewRectCells.cMin + 1) / 2).toFixed(1)} × {((previewRectCells.rMax - previewRectCells.rMin + 1) / 2).toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}