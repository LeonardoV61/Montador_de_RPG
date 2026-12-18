import { useState, useEffect} from "react";
import styles from "../Components/PainelUser/Css/styles.UserMenu.module.css";
import NavBarU from "../Components/NavBar/navBarU.jsx";
import Recepcao from "../Components/PainelUser/Recepcao/Recepcao.jsx";
import IndicadorC from "../Components/PainelUser/Indicadores/IndicadorC.jsx";
import PanelDashboard from "../Components/PainelUser/PanelDashboard/PanelDashboard.jsx";
import CampanhasP from "../Components/PainelUser/Campanhas/CampanhaP.jsx";
import AmigoP from "../Components/PainelUser/Amigos/AmigoP.jsx";
import TarefaP from "../Components/PainelUser/Tarefas/TarefaP.jsx";
import AtividadeP from "../Components/PainelUser/Atividade/AtividadeP.jsx";
import BarraL from "../Components/PainelUser/BarraLateral/BarraL.jsx";
import Wiki from "../Components/PainelUser/Wiki/Wiki.jsx";
import MapaCenas from "../Components/PainelUser/Mapas/MapaCenas.jsx";
import Compendio from "../Components/PainelUser/Compendio/Compendio.jsx";
import Personagens from "../Components/PainelUser/Personagens/Personagens.jsx";
import Perfil from "../Components/PainelUser/Perfil/Perfil.jsx";
import Regras from "../Components/PainelUser/Regras/Regras.jsx";
import CodexArcano from "../Components/PainelUser/Codex/CodexArcano.jsx";
import Bestiario from "../Components/PainelUser/Bestiario/Bestiario.jsx";
import Habilidades from "../Components/PainelUser/Habilidades/Habilidades.jsx";
import Diario from "../Components/PainelUser/Diário/Diario.jsx";
import GerenciadorNarrativo from "../Components/PainelUser/Eventos/GerenciadorNarrativo.jsx";
import Eventos from "../Components/PainelUser/EventosJ/Eventos.jsx";
import Anotacao from "../Components/PainelUser/Anotacao/Anotacao.jsx";
import Loots from "../Components/PainelUser/Loot/Loots.jsx";
import Inventario from "../Components/PainelUser/Inventário/inventario.jsx";
import HeronPadrao from "../assets/perfil/Heron.png";
import FichaPersonagem from "./Personagens/FichaPersonagem.jsx";
import CampanhaLobby from "../Components/PainelUser/Campanhas/CampanhaLobby.jsx";

import api from "../utils/api.js";
import CriacaoPersonagem from "../pages/Personagens/CriacaoPersonagem.jsx";
import ModalNovaCampanha from "../Components/PainelUser/Campanhas/ModalNovaCampanha.jsx";
import ModalNovaSessao from "../Components/PainelUser/Campanhas/ModalNovaSessao.jsx";

import { campanhaService } from "../services/campanhaService.js";
import { usuarioService } from "../services/usuarioService.js";

export default function UserMenu() {
  const [roleAtiva, setRoleAtiva] = useState("mestre");
  const [menuAtivo, setMenuAtivo] = useState("dashboard");
  const [usuarioId, setUsuarioId] = useState(null);
  const [modalNovaCampanha, setModalNovaCampanha] = useState(false);
  const [modalNovaSessao, setModalNovaSessao] = useState(null);
  const [personagemSelecionadoId, setPersonagemSelecionadoId] = useState(null);
  const [campanhaAtiva, setCampanhaAtiva] = useState(null);

  const [campanhas, setCampanhas] = useState([]);
  const [amigos, setAmigos] = useState([]);
  const [atividades] = useState([
    { id: 1, descricao: "Oséias atualizou a ficha", momento: "15:25:54" },
    { id: 2, descricao: "Erik Guilherme criou personagem", momento: "13:10:35" },
    { id: 3, descricao: "Sessão VII finalizada", momento: "11:14:24" },
  ]);
  const [tarefas] = useState([
    { id: 1, descricao: "Escrever resumo da sessão anterior", feito: true },
    { id: 2, descricao: "Preparar mapa do templo", feito: true },
    { id: 3, descricao: "Definir estatísticas dos guardas", feito: false },
    { id: 4, descricao: "Criar cena de introdução", feito: false },
  ]);

  const [nome, setNome] = useState("HERON");
  const [imagem, setImagem] = useState(HeronPadrao);
  const [zoom, setZoom] = useState(1);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  const [indicadores, setIndicadores] = useState(null);

  // Perfil do usuário
  useEffect(() => {
    (async () => {
      try {
        const resPerfil = await usuarioService.perfil();
        const perfil = resPerfil?.data?.data || resPerfil?.data || resPerfil;
        if (perfil) {
          setNome(perfil.apelido);
          setImagem(perfil.urlImagem || HeronPadrao);
          setZoom(perfil.zoom || 1);
          setPosX(perfil.posX || 0);
          setPosY(perfil.posY || 0);
          setUsuarioId(perfil.id);
        }
      } catch {
        const dadosSalvos = localStorage.getItem("perfil_rpg");
        if (dadosSalvos) {
          const perfil = JSON.parse(dadosSalvos);
          setNome(perfil.nome || "HERON");
          setImagem(perfil.imagem || HeronPadrao);
          setZoom(perfil.zoom || 1);
          setPosX(perfil.posX || 0);
          setPosY(perfil.posY || 0);
          setUsuarioId(perfil.id);
        }
      }
    })();
  }, []);

  // Indicadores
  useEffect(() => {
    async function carregarIndicadores() {
      try {
        const data = await api.get("/api/dashboard");
        setIndicadores(data);
      } catch (err) {
        console.error("Erro ao carregar indicadores:", err);
        setIndicadores({
          campanhasAtivas: 2,
          jogadores: 5,
          cenasCriadas: 10,
          sessoesEsteMes: 3,
          cenasParaPreparar: 1,
        });
      }
    }
    carregarIndicadores();
  }, []);

  // Dentro do UserMenu.jsx (após carregar `amigos` com `online: false`)
  useEffect(() => {
    if (!usuarioId) return;

    const token = localStorage.getItem("token");
    const wsBase =
      import.meta.env.VITE_WS_URL ||
      "wss://montadorderpgbackend-production.up.railway.app/ws";

    const client = new Client({
      brokerURL: wsBase,
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 5000,
    });

    const aplicarPresenca = (payload) => {
      setAmigos((prev) =>
        prev.map((amigo) => {
          if (Array.isArray(payload?.onlineIds)) {
            return { ...amigo, online: payload.onlineIds.includes(amigo.id) };
          }
          if (Array.isArray(payload?.online)) {
            const idsOuNomes = new Set(
              payload.online.map((item) =>
                typeof item === "object" ? item.id ?? item.usuarioId : item
              )
            );
            return { ...amigo, online: idsOuNomes.has(amigo.id) };
          }
          if (payload?.usuarioId === amigo.id || payload?.id === amigo.id) {
            if (payload.tipo === "OFFLINE" || payload.online === false) {
              return { ...amigo, online: false };
            }
            if (payload.tipo === "ONLINE" || payload.online === true) {
              return { ...amigo, online: true };
            }
          }
          return amigo;
        })
      );
    };

    client.onConnect = () => {
      client.subscribe("/topic/usuarios", (message) => {
        try {
          const dados = JSON.parse(message.body);
          aplicarPresenca(dados);
        } catch (err) {
          console.error("Erro ao processar presença via WS:", err);
        }
      });
    };

    client.onWebSocketClose = () => {
      setAmigos((prev) => prev.map((amigo) => ({ ...amigo, online: false })));
    };

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [usuarioId]);

  // Carregar Campanhas
  useEffect(() => {
    async function carregarCampanhas() {
      try {
        const resCamp = await campanhaService.listarMinhas();
        const campanhasData = resCamp?.data || resCamp;
        
        if (Array.isArray(campanhasData)) {
          setCampanhas(campanhasData);
        }
      } catch (err) {
        console.error("Erro ao carregar campanhas vinculadas:", err);
      }
    }
    carregarCampanhas();
  }, []);

  function criarEtapasPreparacaoSessao(campanha) {
    const nomeCampanha = campanha?.nome || campanha?.titulo || "Nova Campanha";
    const baseId = campanha?.id ?? Date.now();

    return [
      {
        id: `${baseId}-definir-cenario`,
        campanhaId: campanha?.id ?? null,
        descricao: `[${nomeCampanha}] Definir premissas e ganchos da sessão`,
        feito: false,
      },
      {
        id: `${baseId}-preparar-mapa`,
        campanhaId: campanha?.id ?? null,
        descricao: `[${nomeCampanha}] Preparar mapa e cena inicial da sessão`,
        feito: false,
      },
      {
        id: `${baseId}-configurar-entidades`,
        campanhaId: campanha?.id ?? null,
        descricao: `[${nomeCampanha}] Organizar NPCs, ameaças e encontros`,
        feito: false,
      },
      {
        id: `${baseId}-convidar-jogadores`,
        campanhaId: campanha?.id ?? null,
        descricao: `[${nomeCampanha}] Confirmar jogadores e agendar a sessão`,
        feito: false,
      },
    ];
  }

  const handleDeletarCampanha = async (id) => {
    try {
      await campanhaService.deletar(id);
      setCampanhas((prev) => prev.filter(c => c.id !== id));
    } catch (error) {
      console.error("Erro ao deletar campanha:", error);
      alert("Não foi possível deletar a campanha. Tente novamente.");
    }
  };

  const handleAtualizarCampanhaNaLista = (id, novoStatus) => {
    setCampanhas((prev) => 
      prev.map(c => c.id === id ? { ...c, Status: novoStatus } : c)
    );
  }

  function renderConteudo() {
    if (menuAtivo === 'campanha-lobby') {
      return (
        <CampanhaLobby
          campanha={campanhaAtiva}
          usuarioId={usuarioId}
          onVoltar={() => setMenuAtivo('dashboard')}
          onStatusAlterado={(id, novoStatus) => handleAtualizarCampanhaNaLista(id, novoStatus)}
        />
      );
    }

    if (roleAtiva === 'mestre') {
      switch (menuAtivo) {
        case 'perfil':          return (
          <Perfil
            nome={nome} setNome={setNome}
            imagem={imagem} setImagem={setImagem}
            zoom={zoom} setZoom={setZoom}
            posX={posX} setPosX={setPosX}
            posY={posY} setPosY={setPosY}
          />
        );
        case 'dashboard':   return renderDashboard();
        case 'wiki':        return <Wiki />;
        case 'mapas':       return <MapaCenas />;
        case 'compendio':   return <Compendio />;
        case 'codexArcano': return <CodexArcano />;
        case 'bestiario':   return <Bestiario />;
        case 'eventos':     return <GerenciadorNarrativo />;
        case 'anotacoes':   return <Anotacao />;
        case 'itens':       return <Loots />;
        default:            return renderDashboard();
      }
    }

    switch (menuAtivo) {
      case 'perfil':          return (
        <Perfil
          nome={nome} setNome={setNome}
          imagem={imagem} setImagem={setImagem}
          zoom={zoom} setZoom={setZoom}
          posX={posX} setPosX={setPosX}
          posY={posY} setPosY={setPosY}
        />
      );
      case 'dashboard':       return renderDashboard();
      case 'personagens':     return (
        <Personagens 
          menuAtivo={menuAtivo} 
          setMenuAtivo={setMenuAtivo}
          setPersonagemSelecionadoId={setPersonagemSelecionadoId}
        />
      );
      case 'criarPersonagem': return <CriacaoPersonagem setMenuAtivo={setMenuAtivo}/>;
      case 'verFicha':        
        return (
          <FichaPersonagem 
            idPersonagem={personagemSelecionadoId} 
            onVoltar={() => setMenuAtivo('personagens')} 
            nome={nome}
          />
        );
      case 'regras':      return <Regras />;
      case 'habilidades': return <Habilidades />;
      case 'diario':      return <Diario />;
      case 'eventos':     return <Eventos />;
      case 'inventario':  return <Inventario />;
      default:            return renderDashboard();
    }
  }

  function renderDashboard() {
    return (
      <>
        <Recepcao nome={nome} />
        <IndicadorC dados={indicadores} />
        <section className={styles.grid}>
          <PanelDashboard
            titulo="MINHAS CAMPANHAS"
            canto="btn"
            botao={roleAtiva === 'mestre'
              ? <button onClick={() => setModalNovaCampanha(true)}>+ Nova</button>
              : undefined}
          >
            {campanhas.map((c) => (
              <CampanhasP
                key={c.id}
                campanha={c}
                onAbrirLobby={(camp) => {
                  setCampanhaAtiva(camp);
                  setMenuAtivo('campanha-lobby');
                  window.scrollTo({top: 0, behavior: "smooth"})
                }}
                onDeletar={handleDeletarCampanha} 
              />
            ))}
          </PanelDashboard>
          <PanelDashboard titulo="JOGADORES ONLINE" canto={amigos.filter((a) => a.online).length}>
            {amigos.map((a) => <AmigoP key={a.id} amigo={a} />)}
          </PanelDashboard>
          <PanelDashboard titulo="PREPARAÇÃO PARA PRÓXIMA SESSÃO">
            {tarefas.map((t) => <TarefaP key={t.id} tarefa={t} />)}
          </PanelDashboard>
          <PanelDashboard titulo="ATIVIDADE RECENTE">
            {atividades.map((a) => <AtividadeP key={a.id} atividade={a} />)}
          </PanelDashboard>
        </section>
      </>
    );
  }

  return (
    <div className={styles.app}>
      <BarraL
        roleAtiva={roleAtiva}
        setRoleAtiva={setRoleAtiva}
        menuAtivo={menuAtivo}
        setMenuAtivo={setMenuAtivo}
        nome={nome}
        imagem={imagem}
        zoom={zoom}
        posX={posX}
        posY={posY}
        onNovaCampanha={() => setModalNovaCampanha(true)}
        onNovaSessao={() => setModalNovaSessao(campanhaAtiva?.id ?? null)}
      />
      <main className={styles.main}>
        <NavBarU />
        {renderConteudo()}
      </main>

      {modalNovaCampanha && (
        <ModalNovaCampanha
          usuarioId={usuarioId}
          onClose={() => setModalNovaCampanha(false)}
          onCriada={(nova) => {
            setCampanhas((prev) => [...prev, nova]);
            setTarefas((prev) => [...criarEtapasPreparacaoSessao(nova), ...prev]);
          }}
        />
      )}
      {modalNovaSessao && (
        <ModalNovaSessao
          campanhaId={modalNovaSessao}
          onClose={() => setModalNovaSessao(null)}
          onCriada={(sessao) => console.log('Sessão iniciada', sessao)}
        />
      )}
    </div>
  );
}