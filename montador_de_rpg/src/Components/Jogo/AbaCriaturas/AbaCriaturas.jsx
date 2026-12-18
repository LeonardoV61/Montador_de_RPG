import { useState } from 'react';
import {
  Skull,
  Plus,
  Heart,
  Shield,
  Package,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import styles from './styles.AbaCriaturas.module.css';

const CONDICOES_DISPONIVEIS = ['Ferido', 'Exausto', 'Exposto', 'Atordoado', 'Cego'];

export default function AbaCriaturas({
  criaturas = [],
  selecionadaId,
  onSelecionar,
  onAtualizar,
  onAdicionar,
  onRemover,
  onLiberarLoot,
}) {
  const [busca, setBusca] = useState('');
  const [formAberto, setFormAberto] = useState(false);
  const [novaCriatura, setNovaCriatura] = useState({
    nome: '',
    tipo: '',
    hpMax: 10,
    gd: 10,
    armadura: 0,
    iniciativa: 10,
  });
  const [novoItem, setNovoItem] = useState({
    nome: '',
    info: '',
    quantidade: 1,
    visivelParaJogadores: false,
  });

  const filtradas = criaturas.filter((c) =>
    `${c.nome} ${c.tipo || ''}`.toLowerCase().includes(busca.toLowerCase())
  );

  const selecionada = criaturas.find((c) => c.id === selecionadaId) || filtradas[0] || null;

  function handleCriarCriatura(e) {
    e.preventDefault();
    if (!novaCriatura.nome.trim()) return;

    const id = `criatura-${Date.now()}`;
    onAdicionar?.({
      id,
      instanciaId: null,
      nome: novaCriatura.nome.trim(),
      tipo: novaCriatura.tipo.trim() || 'Inimigo',
      hpAtual: Number(novaCriatura.hpMax) || 10,
      hpMax: Number(novaCriatura.hpMax) || 10,
      gd: Number(novaCriatura.gd) || 10,
      armadura: Number(novaCriatura.armadura) || 0,
      iniciativa: Number(novaCriatura.iniciativa) || 10,
      condicoes: [],
      status: 'ativo',
      lootLiberado: false,
      loot: [],
    });

    onSelecionar?.(id);
    setNovaCriatura({ nome: '', tipo: '', hpMax: 10, gd: 10, armadura: 0, iniciativa: 10 });
    setFormAberto(false);
  }

  function alterarHp(criatura, delta) {
    const proximoHp = Math.max(0, Math.min(criatura.hpMax, criatura.hpAtual + delta));
    const proximoStatus = proximoHp === 0 ? 'derrotado' : 'ativo';
    onAtualizar?.(criatura.id, { hpAtual: proximoHp, status: proximoStatus });
  }

  function alternarCondicao(criatura, condicao) {
    const lista = criatura.condicoes || [];
    const novas = lista.includes(condicao)
      ? lista.filter((c) => c !== condicao)
      : [...lista, condicao];
    onAtualizar?.(criatura.id, { condicoes: novas });
  }

  function adicionarItemLoot(e) {
    e.preventDefault();
    if (!selecionada || !novoItem.nome.trim()) return;

    const item = {
      id: `loot-${Date.now()}`,
      nome: novoItem.nome.trim(),
      info: novoItem.info.trim() || 'Item',
      quantidade: Math.max(1, Number(novoItem.quantidade) || 1),
      visivelParaJogadores: novoItem.visivelParaJogadores,
      coletado: false,
    };

    onAtualizar?.(selecionada.id, {
      loot: [...(selecionada.loot || []), item],
    });
    setNovoItem({ nome: '', info: '', quantidade: 1, visivelParaJogadores: false });
  }

  function alternarVisibilidadeItem(criatura, itemId) {
    const lootAtualizado = (criatura.loot || []).map((item) =>
      item.id === itemId
        ? { ...item, visivelParaJogadores: !item.visivelParaJogadores }
        : item
    );
    onAtualizar?.(criatura.id, { loot: lootAtualizado });
  }

  function removerItemLoot(criatura, itemId) {
    const lootAtualizado = (criatura.loot || []).filter((item) => item.id !== itemId);
    onAtualizar?.(criatura.id, { loot: lootAtualizado });
  }

  return (
    <div className={styles.container}>
      {/* Topo: busca + botão adicionar */}
      <div className={styles.topo}>
        <input
          type="text"
          className={styles.inputBusca}
          placeholder="Buscar criatura..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button
          type="button"
          className={styles.btnAdicionar}
          onClick={() => setFormAberto((prev) => !prev)}
          title="Inserir criatura na batalha"
        >
          <Plus size={14} /> Criatura
        </button>
      </div>

      {/* Formulário inline para nova criatura */}
      {formAberto && (
        <form className={styles.formNova} onSubmit={handleCriarCriatura}>
          <input
            type="text"
            placeholder="Nome (ex.: Goblin Saqueador)"
            value={novaCriatura.nome}
            onChange={(e) => setNovaCriatura((p) => ({ ...p, nome: e.target.value }))}
            required
          />
          <input
            type="text"
            placeholder="Tipo / Papel"
            value={novaCriatura.tipo}
            onChange={(e) => setNovaCriatura((p) => ({ ...p, tipo: e.target.value }))}
          />
          <div className={styles.gridStats}>
            <label>
              HP
              <input
                type="number"
                min="1"
                value={novaCriatura.hpMax}
                onChange={(e) => setNovaCriatura((p) => ({ ...p, hpMax: e.target.value }))}
              />
            </label>
            <label>
              GD
              <input
                type="number"
                value={novaCriatura.gd}
                onChange={(e) => setNovaCriatura((p) => ({ ...p, gd: e.target.value }))}
              />
            </label>
            <label>
              ARM
              <input
                type="number"
                value={novaCriatura.armadura}
                onChange={(e) => setNovaCriatura((p) => ({ ...p, armadura: e.target.value }))}
              />
            </label>
            <label>
              INI
              <input
                type="number"
                value={novaCriatura.iniciativa}
                onChange={(e) => setNovaCriatura((p) => ({ ...p, iniciativa: e.target.value }))}
              />
            </label>
          </div>
          <div className={styles.acoesForm}>
            <button type="button" className={styles.btnSecundario} onClick={() => setFormAberto(false)}>
              Cancelar
            </button>
            <button type="submit" className={styles.btnPrimario}>
              Inserir
            </button>
          </div>
        </form>
      )}

      {/* Lista de criaturas na batalha */}
      <div className={styles.lista}>
        {filtradas.map((c) => {
          const ativa = selecionada?.id === c.id;
          const derrotada = c.status === 'derrotado' || c.hpAtual === 0;
          return (
            <button
              key={c.id}
              type="button"
              className={`${styles.cardCriatura} ${ativa ? styles.cardAtiva : ''} ${
                derrotada ? styles.cardDerrotada : ''
              }`}
              onClick={() => onSelecionar?.(c.id)}
            >
              <div className={styles.cardCabecalho}>
                <span className={styles.cardNome}>
                  <Skull size={13} /> {c.nome}
                </span>
                <span className={styles.cardIni}>INI {c.iniciativa}</span>
              </div>
              <div className={styles.cardMeta}>
                <span>
                  HP {c.hpAtual}/{c.hpMax}
                </span>
                <span>GD {c.gd}</span>
                <span>ARM {c.armadura}</span>
                {(c.inventario?.length || 0) > 0 && (
                  <span className={styles.badgeLoot}>
                    <Package size={11} /> {c.inventario.length}
                  </span>
                )}
              </div>
            </button>
          );
        })}

        {filtradas.length === 0 && (
          <p className={styles.vazio}>Nenhuma criatura inserida nesta batalha.</p>
        )}
      </div>

      {/* Ficha rápida + Loot da criatura selecionada */}
      {selecionada && (
        <div className={styles.ficha}>
          <div className={styles.fichaTopo}>
            <div>
              <strong>{selecionada.nome}</strong>
              <small>{selecionada.tipo}</small>
            </div>
            <button
              type="button"
              className={styles.btnRemover}
              onClick={() => onRemover?.(selecionada.id)}
              title="Remover criatura da batalha"
            >
              <Trash2 size={14} />
            </button>
          </div>

          {/* Controle de HP */}
          <div className={styles.blocoHp}>
            <span>
              <Heart size={13} /> HP {selecionada.hpAtual}/{selecionada.hpMax}
            </span>
            <div className={styles.controlesHp}>
              <button type="button" onClick={() => alterarHp(selecionada, -5)}>
                -5
              </button>
              <button type="button" onClick={() => alterarHp(selecionada, -1)}>
                -1
              </button>
              <button type="button" onClick={() => alterarHp(selecionada, 1)}>
                +1
              </button>
              <button type="button" onClick={() => alterarHp(selecionada, 5)}>
                +5
              </button>
            </div>
          </div>

          {/* Status rápido */}
          <div className={styles.linhaStats}>
            <span>
              <Shield size={12} /> GD {selecionada.gd}
            </span>
            <span>ARM {selecionada.armadura}</span>
            <button
              type="button"
              className={styles.btnStatus}
              onClick={() =>
                onAtualizar?.(selecionada.id, {
                  status: selecionada.status === 'derrotado' ? 'ativo' : 'derrotado',
                })
              }
            >
              {selecionada.status === 'derrotado' ? 'Derrotada' : 'Ativa'}
            </button>
          </div>

          {/* Condições */}
          <div className={styles.secao}>
            <span className={styles.tituloSecao}>Condições</span>
            <div className={styles.chips}>
              {CONDICOES_DISPONIVEIS.map((cond) => {
                const marcado = selecionada.condicoes?.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    className={`${styles.chip} ${marcado ? styles.chipAtivo : ''}`}
                    onClick={() => alternarCondicao(selecionada, cond)}
                  >
                    {cond}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loot / Itens carregados */}
          <div className={styles.secao}>
            <div className={styles.topoLoot}>
              <span className={styles.tituloSecao}>
                <Package size={12} /> Inventário ({selecionada.inventario?.length || 0})
              </span>
              {(selecionada.inventario?.length || 0) > 0 && (
                <button
                  type="button"
                  className={`${styles.btnLiberar} ${
                    selecionada.lootLiberado ? styles.btnLiberado : ''
                  }`}
                  onClick={() => onLiberarLoot?.(selecionada)}
                  disabled={selecionada.lootLiberado}
                >
                  {selecionada.lootLiberado ? (
                    <>
                      <CheckCircle2 size={12} /> Liberado
                    </>
                  ) : (
                    <>
                      <Sparkles size={12} /> Liberar Loot
                    </>
                  )}
                </button>
              )}
            </div>
            <small className={styles.dicaInventario}>
              Gerencie os itens na aba Inventário.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}