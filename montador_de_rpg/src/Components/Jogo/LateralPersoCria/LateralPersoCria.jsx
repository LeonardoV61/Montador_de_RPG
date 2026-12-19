import styles from './styles.LateralPersoCria.module.css';
import { Sword, Backpack, Dices, Skull } from 'lucide-react';
import Aba from '../Aba/Aba';
import AbaPersonagem from '../AbaPersonagem/AbaPersonagem';
import AbaCriaturas from '../AbaCriaturas/AbaCriaturas.jsx';
import AbaInventario from '../AbaInventario/AbaInventario';
import AbaDados from '../AbaDados/AbaDados';

export default function LateralPersoCria({
  roleAtiva,
  criaturasBatalha,
  criaturaSelecionadaId,
  onSelecionarCriatura,
  onAtualizarCriatura,
  onAdicionarCriatura,
  onRemoverCriatura,
  onLiberarLoot,
  resetInventarioKey,
  onColetarLoot,
}) {
  const instanciaId =
    localStorage.getItem('instanciaAtiva') || localStorage.getItem('instanciaId');

  const criaturaSelecionada =
    criaturasBatalha?.find((c) => c.id === criaturaSelecionadaId) || null;

  const criaturaMortou =
    criaturaSelecionada?.status === 'derrotado' ||
    criaturaSelecionada?.hpAtual === 0;

  // Chave independente da aba Inventário: muda quando o mestre troca de criatura
  // ou quando a criatura selecionada morre, sem acoplar o layout interno da aba.
  const chaveInventario =
    roleAtiva === 'mestre'
      ? `mestre-${criaturaSelecionada?.id ?? 'nenhuma'}-${criaturaMortou ? 'morta' : 'viva'}-${resetInventarioKey ?? 0}`
      : `jogador-${instanciaId ?? 'padrao'}`;

  return (
    <aside className={styles.lateralPersonagem}>
      {roleAtiva === 'mestre' ? (
        <Aba id="Criaturas" titulo="Criaturas" icone={<Skull size={16} />} peso={5}>
          <AbaCriaturas
            criaturas={criaturasBatalha}
            selecionadaId={criaturaSelecionadaId}
            onSelecionar={onSelecionarCriatura}
            onAtualizar={onAtualizarCriatura}
            onAdicionar={onAdicionarCriatura}
            onRemover={onRemoverCriatura}
            onLiberarLoot={onLiberarLoot}
          />
        </Aba>
      ) : (
        <Aba id="Cavaleiro" titulo="Cavaleiro" icone={<Sword size={16} />} peso={5}>
          <AbaPersonagem instanciaId={instanciaId} />
        </Aba>
      )}

      <Aba id="Inventario" titulo="Inventário" icone={<Backpack size={16} />} peso={4}>
        <AbaInventario
          key={chaveInventario}
          instanciaId={instanciaId}
          modo={roleAtiva === 'mestre' ? 'criatura' : 'proprio'}
          semAlvo={roleAtiva === 'mestre' && (!criaturaSelecionada || criaturaMortou)}
          titulo={roleAtiva === 'mestre' ? criaturaSelecionada?.nome : undefined}
          itens={roleAtiva === 'mestre' && !criaturaMortou ? (criaturaSelecionada?.inventario || []) : undefined}
          saques={roleAtiva === 'mestre' ? undefined : criaturasBatalha}
          onColetar={roleAtiva === 'mestre' ? undefined : onColetarLoot}
        />
      </Aba>

      <Aba id="Dados" titulo="Dados" icone={<Dices size={16} />} peso={3}>
        <AbaDados />
      </Aba>
    </aside>
  );
}