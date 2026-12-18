import { useState } from 'react';
import { Sword, Shield, ShieldAlert, Package, Search, Plus, Trash2, Hand } from 'lucide-react';
import styles from './styles.AbaInventario.module.css';
import ItemInventario from '../ItemInventario/ItemInventario.jsx';

const ICONES = { arma: Sword, escudo: Shield, armadura: ShieldAlert, item: Package };
const renderIcone = (tipo) => {
  const Icone = ICONES[tipo] || Package;
  return <Icone size={16} className={styles.corIcone} />;
};

const ITENS_INICIAIS_JOGADOR = [
  { id: 'p1', tipoIcone: 'arma', nome: 'Espada Longa', info: '1d8', categoria: 'Arma Marcial',
    descricao: 'Uma espada versátil forjada em aço de alta qualidade.', propriedades: 'Corte / Perfuração',
    quantidade: 1, equipado: true },
  { id: 'p2', tipoIcone: 'escudo', nome: 'Escudo de Carvalho', info: '+1 ARM', categoria: 'Escudo',
    descricao: 'Camadas de carvalho reforçadas com metal.', propriedades: 'Bloqueio',
    quantidade: 1, equipado: true },
];

export default function AbaInventario({
  modo = 'proprio',          // 'proprio' (jogador) | 'criatura' (mestre)
  titulo,
  itens,                     // só no modo criatura (controlado)
  semAlvo = false,
  onAlternarEquipado,
  onAdicionarItem,
  onRemoverItem,
  saques = [],               // só no modo próprio
  onColetar,
}) {
  const [busca, setBusca] = useState('');
  const [itemAberto, setItemAberto] = useState(null);
  const [meusItens, setMeusItens] = useState(ITENS_INICIAIS_JOGADOR);
  const [novoNome, setNovoNome] = useState('');
  const [novoTipo, setNovoTipo] = useState('item');

  const isCriatura = modo === 'criatura';
  const lista = isCriatura ? (itens || []) : meusItens;

  const itensFiltrados = lista.filter(i => i.nome.toLowerCase().includes(busca.toLowerCase()));

  function alternarEquipamento(e, id) {
    e.stopPropagation();
    if (isCriatura) onAlternarEquipado?.(id);
    else setMeusItens(prev => prev.map(i => i.id === id ? { ...i, equipado: !i.equipado } : i));
  }

  function remover(e, id) {
    e.stopPropagation();
    if (itemAberto?.id === id) setItemAberto(null);
    onRemoverItem?.(id);
  }

  function adicionar(e) {
    e.preventDefault();
    if (!novoNome.trim()) return;
    onAdicionarItem?.({
      id: `item-${Date.now()}`, tipoIcone: novoTipo, nome: novoNome.trim(),
      info: novoTipo === 'item' ? 'Item' : '—', categoria: 'Item', descricao: '', propriedades: '',
      quantidade: 1, equipado: false, visivelParaJogadores: false, coletado: false,
    });
    setNovoNome('');
  }

  function coletar(criatura, item) {
    onColetar?.(criatura.id, item.id);
    setMeusItens(prev => [...prev, {
      ...item, id: `${item.id}-${Date.now()}`, equipado: false,
    }]);
  }

  if (isCriatura && semAlvo) {
    return <div className={styles.containerAbasInterno}><p className={styles.vazio}>Selecione uma criatura na aba Criaturas.</p></div>;
  }

  return (
    <div className={styles.containerAbasInterno}>
      {titulo && <div className={styles.tituloInventario}>{titulo}</div>}

      <div className={styles.cabecalhoInventario}>
        <div className={styles.caixaPesquisaGeral}>
          <Search size={14} className={styles.iconeLupa} />
          <input type="text" placeholder="Buscar item..." value={busca}
            onChange={(e) => setBusca(e.target.value)} className={styles.inputFiltroTexto} />
        </div>
      </div>

      <div className={styles.abaInventario}>
        {itensFiltrados.map((item) => (
          <div key={item.id}
            className={`${styles.cardItemMochila} ${item.equipado ? styles.cardEquipado : ''}`}
            onClick={() => setItemAberto(itemAberto?.id === item.id ? null : item)}>
            <div className={styles.itemLayoutOriginal}>
              <ItemInventario icone={renderIcone(item.tipoIcone)} nome={item.nome} info={item.info} />
            </div>
            <button
              className={`${styles.btnAcaoMochila} ${item.equipado ? styles.btnMochilaDesequipar : styles.btnMochilaEquipar}`}
              onClick={(e) => alternarEquipamento(e, item.id)}>
              {item.equipado ? 'Desequipar' : 'Equipar'}
            </button>
            {isCriatura && (
              <button className={styles.btnRemoverItem} onClick={(e) => remover(e, item.id)} title="Remover item">
                <Trash2 size={12} />
              </button>
            )}
          </div>
        ))}

        {itensFiltrados.length === 0 && <p className={styles.vazio}>Inventário vazio.</p>}

        {/* Mestre: adicionar item à criatura */}
        {isCriatura && (
          <form className={styles.formAddItem} onSubmit={adicionar}>
            <input type="text" placeholder="Novo item..." value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)} />
            <select value={novoTipo} onChange={(e) => setNovoTipo(e.target.value)}>
              <option value="arma">Arma</option>
              <option value="escudo">Escudo</option>
              <option value="armadura">Armadura</option>
              <option value="item">Item</option>
            </select>
            <button type="submit"><Plus size={13} /></button>
          </form>
        )}

        {/* Jogador: saque disponível */}
        {!isCriatura && saques.map((criatura) => {
          const pendentes = (criatura.inventario || []).filter(i => i.visivelParaJogadores && !i.coletado);
          if (pendentes.length === 0) return null;
          return (
            <div key={criatura.id} className={styles.secaoSaque}>
              <span className={styles.tituloSaque}>Saque · {criatura.nome}</span>
              {pendentes.map((item) => (
                <div key={item.id} className={styles.itemSaque}>
                  <span>{item.nome} ×{item.quantidade}</span>
                  <button type="button" onClick={() => coletar(criatura, item)}>
                    <Hand size={12} /> Pegar
                  </button>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Popup de detalhes (igual ao seu) */}
      {itemAberto && (
        <div className={styles.cardDetalhesPopup}>
          <div className={styles.headerPopup}>
            <div className={styles.tituloAgrupado}>
              {renderIcone(itemAberto.tipoIcone)}
              <span className={styles.tituloPopupNome}>{itemAberto.nome}</span>
            </div>
            <button className={styles.btnFecharPopup} onClick={() => setItemAberto(null)}>✕</button>
          </div>
          <div className={styles.corpoPopup}>
            <div className={styles.metaPopupInfo}>
              <span className={styles.badgeCategoria}>{itemAberto.categoria}</span>
              <span className={styles.atributoBadge}>{itemAberto.info}</span>
            </div>
            <div className={styles.divisorPopup} />
            <p className={styles.descricaoPopupTexto}>{itemAberto.descricao || 'Sem descrição.'}</p>
            {itemAberto.propriedades && (
              <div className={styles.propriedadesContainer}>
                <span className={styles.propriedadesLabel}>Propriedades:</span>
                <p className={styles.propriedadesTexto}>{itemAberto.propriedades}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}