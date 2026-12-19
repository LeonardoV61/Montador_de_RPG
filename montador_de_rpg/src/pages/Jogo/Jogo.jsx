import { useState, useEffect, useRef, createContext, useCallback, useMemo } from 'react';
import styles from './styles.Jogo.module.css';
import NavBarJogo from '../../Components/NavBar/navBarG.jsx';
import LateralPersoCria from '../../Components/Jogo/LateralPersoCria/LateralPersoCria.jsx';
import Mapa from '../../Components/Jogo/Mapa/Mapa.jsx';
import LateralHistorico from '../../Components/Jogo/LateralHistorico/LateralHistorico.jsx';
import { Dices } from 'lucide-react';
import { cenaService } from '../../services/cenaService.js';
import { useSessaoWS } from '../../services/useSessaoWS.js';

export const ContextoRegistros      = createContext(null);
export const ContextoAbasPersonagem = createContext(null);
export const ContextoMesaFisica     = createContext(null);
export const ContextoParticipantes  = createContext(null);

// Fora do componente: não é recriada a cada render
const AUTO_LIBERAR_LOOT_AO_MORRER = true;

export default function Jogo() {
  const roleNaSessao = localStorage.getItem('role_sessao_ativa') || 'jogador'; // se quiser testar a tela do mestre troque o a tag 'jogador' por 'mestre'
  const idSessao = localStorage.getItem('idSessaoAtiva');
  const [modoBatalha, setModoBatalha] = useState(false);
  const [statusSessao, setStatusSessao] = useState('ativa');

  const [registros, setRegistros] = useState([
    { id: 1, aba: 'Chat', autor: 'Mestre', horario: '20:03', texto: 'A estrada de terra leva por colinas cobertas de névoa...' },
    { id: 3, aba: 'Roll', icone: <Dices />, autor: 'Aldric', tipo: 'Força', valor: 17, dado: 'd20', valorAtributo: 14 },
  ]);

  const [abasAbertas, setAbasAbertas] = useState({});

  // CORREÇÃO PRINCIPAL: se o valor não mudou, devolve o MESMO objeto (prev).
  // Antes, ele criava um objeto novo a cada chamada, mesmo sem mudança real,
  // o que re-renderiza todos os consumidores do contexto e pode gerar loop
  // infinito se algum componente chama definirAbaAberta dentro de um useEffect.
  const definirAbaAberta = useCallback((id, aberto) => {
    if (!id) return;
    setAbasAbertas((prev) => {
      if (prev[id] === aberto) return prev;
      return { ...prev, [id]: aberto };
    });
  }, []);

  const [dadosAtivosNaMesa, setDadosAtivosNaMesa] = useState([]);
  const [resultadosMesa, setResultadosMesa]       = useState({});
  const [tipoRolamento, setTipoRolamento]         = useState('Selecione seus dados');

  const possuiDadosInterativos = useMemo(
    () => dadosAtivosNaMesa.some((d) => !d.lancado),
    [dadosAtivosNaMesa]
  );

  const timersRef = useRef(new Map());
  const processadosRef = useRef(new Set());

  const handleResultadoFisico = useCallback((id, valor, faces) => {
    if (processadosRef.current.has(id)) return;   // ignora chamada duplicada
    processadosRef.current.add(id);

    const label = faces === 2 ? 'Moeda' : `d${faces}`;
    setResultadosMesa((prev) => ({ ...prev, [id]: { valor, label } }));
    setDadosAtivosNaMesa((prev) => prev.map((d) => (d.id === id ? { ...d, lancado: true } : d)));
    setRegistros((prev) => [...prev, {
      id: Date.now() + Math.random(), aba: 'Roll',
      icone: faces === 2 ? '🪙' : '🎲', autor: 'Você',
      tipo: 'Mesa Física', valor, dado: label, valorAtributo: false,
    }]);

    const t = setTimeout(() => {
      setDadosAtivosNaMesa((prev) => prev.filter((d) => d.id !== id));
      timersRef.current.delete(id);
      processadosRef.current.delete(id);
    }, 5000);
    timersRef.current.set(id, t);
  }, []);

  const limparMesa = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current.clear();
    processadosRef.current.clear();
    setDadosAtivosNaMesa([]);
    setResultadosMesa({});
    setTipoRolamento('Selecione seus dados');
  }, []);

  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  const [participantes, setParticipantes] = useState([]);

  useEffect(() => {
    if (!idSessao) return;
    let ativo = true;
    (async () => {
      try {
        const res = await cenaService.buscarCenaAtiva(idSessao);
        const data = res?.data || res;
        if (ativo) {
          setParticipantes(data?.participantes || []);
        }
      } catch (e) {
        console.error('Erro ao carregar cena', e);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [idSessao]);

  const wsCallbacks = useMemo(() => ({
    onMovimento: (body) => {
      setParticipantes((prev) =>
        prev.map((p) =>
          p.idInstancia === body.idInstancia
            ? { ...p, posicao: { x: body.x, y: body.y } }
            : p
        )
      );
    },
    onNovaMensagem: (msg) => {
      if (!msg?.content) return;
      setRegistros((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          aba: 'Chat',
          autor: msg.autor || 'Participante',
          horario: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          texto: msg.content,
        },
      ]);
    },
  }), []);

  const wsState = useSessaoWS(idSessao, wsCallbacks);

  const valorContextoAbasPersonagem = useMemo(
    () => ({ abasAbertas, definirAbaAberta }),
    [abasAbertas, definirAbaAberta]
  );

  const valorContextoMesa = useMemo(() => ({
    dadosAtivosNaMesa,
    setDadosAtivosNaMesa,
    resultadosMesa,
    tipoRolamento,
    setTipoRolamento,
    limparMesa,
    possuiDadosInterativos,
    onDadoParou: handleResultadoFisico,
  }), [
    dadosAtivosNaMesa,
    resultadosMesa,
    tipoRolamento,
    limparMesa,
    possuiDadosInterativos,
    handleResultadoFisico,
  ]);

  const valorContextoParticipantes = useMemo(
    () => ({ participantes, setParticipantes, idSessao, ws: wsState }),
    [participantes, idSessao, wsState]
  );

  const valorContextoRegistros = useMemo(
    () => ({ registros, setRegistros }),
    [registros]
  );

  /* ------------------------- Criaturas / Batalha ------------------------- */

  const [criaturasBatalha, setCriaturasBatalha] = useState([{
    id: 'guarda-1',
    instanciaId: null,
    nome: 'Guarda 1',
    tipo: 'Humanoide · Sentinela',
    hpAtual: 10, hpMax: 10, gd: 12, armadura: 1, iniciativa: 14,
    condicoes: [],
    status: 'ativo',
    lootLiberado: false,
    inventario: [
      { id: 'item-1', tipoIcone: 'arma', nome: 'Espada Curta', info: '1d6',
        categoria: 'Arma Simples', descricao: 'Lâmina curta de serviço.', propriedades: 'Corte',
        quantidade: 1, equipado: true, visivelParaJogadores: false, coletado: false },
      { id: 'item-2', tipoIcone: 'item', nome: 'Chave de Ferro', info: 'Chave',
        categoria: 'Item', descricao: 'Abre a cela do calabouço.', propriedades: '',
        quantidade: 1, equipado: false, visivelParaJogadores: false, coletado: false },
    ],
  }]);

  const [criaturaSelecionadaId, setCriaturaSelecionadaId] = useState('guarda-1');

  const adicionarCriaturaBatalha = useCallback((nova) => {
    setCriaturasBatalha((prev) => [...prev, nova]);
  }, []);

  const atualizarCriaturaBatalha = useCallback((id, patch) => {
    setCriaturasBatalha((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const removerCriaturaBatalha = useCallback((id) => {
    setCriaturasBatalha((prev) => prev.filter((c) => c.id !== id));
    setCriaturaSelecionadaId((atual) => (atual === id ? null : atual));
  }, []);

  const alternarEquipadoCriatura = useCallback((criaturaId, itemId) => {
    setCriaturasBatalha((prev) => prev.map((c) => c.id !== criaturaId ? c : {
      ...c,
      inventario: (c.inventario || []).map((i) => i.id === itemId ? { ...i, equipado: !i.equipado } : i),
    }));
  }, []);

  const adicionarItemCriatura = useCallback((criaturaId, item) => {
    setCriaturasBatalha((prev) => prev.map((c) => c.id !== criaturaId ? c : {
      ...c, inventario: [...(c.inventario || []), item],
    }));
  }, []);

  const removerItemCriatura = useCallback((criaturaId, itemId) => {
    setCriaturasBatalha((prev) => prev.map((c) => c.id !== criaturaId ? c : {
      ...c, inventario: (c.inventario || []).filter((i) => i.id !== itemId),
    }));
  }, []);

  const coletarItemLoot = useCallback((criaturaId, itemId) => {
    setCriaturasBatalha((prev) => prev.map((c) => c.id !== criaturaId ? c : {
      ...c,
      inventario: (c.inventario || []).map((i) => i.id === itemId ? { ...i, coletado: true } : i),
    }));
  }, []);

  // 1) PRIMEIRO a função
  const liberarLootCriatura = useCallback((criatura) => {
    setCriaturasBatalha((prev) => prev.map((c) => c.id !== criatura.id ? c : {
      ...c,
      lootLiberado: true,
      inventario: (c.inventario || []).map((i) => ({ ...i, visivelParaJogadores: true })),
    }));
    setRegistros((prev) => [...prev, {
      id: Date.now() + Math.random(), aba: 'Chat', autor: 'Sistema',
      horario: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      texto: `Saque liberado de ${criatura.nome}: ${(criatura.inventario || []).map((i) => `${i.nome} (x${i.quantidade})`).join(', ')}.`,
    }]);
  }, []);

  // 2) DEPOIS o efeito que a usa.
  // A ref garante que cada criatura seja processada UMA única vez,
  // mesmo no StrictMode (que executa efeitos duas vezes em desenvolvimento).
  const lootJaLiberadoRef = useRef(new Set());

  useEffect(() => {
    if (!AUTO_LIBERAR_LOOT_AO_MORRER) return;

    const mortas = criaturasBatalha.filter(
      (c) =>
        c.status === 'derrotado' &&
        !c.lootLiberado &&
        (c.inventario?.length || 0) > 0 &&
        !lootJaLiberadoRef.current.has(c.id)
    );

    mortas.forEach((c) => {
      lootJaLiberadoRef.current.add(c.id);
      liberarLootCriatura(c);
    });
  }, [criaturasBatalha, liberarLootCriatura]);

  return (
    <>
      <NavBarJogo
        roleAtiva={roleNaSessao}
        statusSessao={statusSessao}
        modoBatalha={modoBatalha}
        onAlternarModoMapa={() => setModoBatalha((prev) => !prev)}
        onAlterarStatusSessao={setStatusSessao}
      />
      <ContextoRegistros.Provider value={valorContextoRegistros}>
        <ContextoAbasPersonagem.Provider value={valorContextoAbasPersonagem}>
          <ContextoMesaFisica.Provider value={valorContextoMesa}>
            <ContextoParticipantes.Provider value={valorContextoParticipantes}>
              <div className={styles.jogo}>
                <LateralPersoCria
                  roleAtiva={roleNaSessao}
                  criaturasBatalha={criaturasBatalha}
                  criaturaSelecionadaId={criaturaSelecionadaId}
                  onSelecionarCriatura={setCriaturaSelecionadaId}
                  onAtualizarCriatura={atualizarCriaturaBatalha}
                  onAdicionarCriatura={adicionarCriaturaBatalha}
                  onRemoverCriatura={removerCriaturaBatalha}
                  onLiberarLoot={liberarLootCriatura}
                  onAlternarEquipado={alternarEquipadoCriatura}
                  onAdicionarItem={adicionarItemCriatura}
                  onRemoverItem={removerItemCriatura}
                  onColetarLoot={coletarItemLoot}
                />

                <div style={{ flex: 1, position: 'relative', height: '100%', overflow: 'hidden' }}>
                  <Mapa roleAtiva={roleNaSessao} modoBatalha={modoBatalha} />
                </div>
                <LateralHistorico roleAtiva={roleNaSessao} />
              </div>
            </ContextoParticipantes.Provider>
          </ContextoMesaFisica.Provider>
        </ContextoAbasPersonagem.Provider>
      </ContextoRegistros.Provider>
    </>
  );
}