import styles from './styles.LateralPersoCria.module.css';
import { Sword, Backpack, Dices, Skull} from 'lucide-react';
import Aba from '../Aba/Aba';
import AbaPersonagem from '../AbaPersonagem/AbaPersonagem';
import AbaCriaturas from '../AbaCriaturas/AbaCriaturas.jsx';
import AbaInventario from '../AbaInventario/AbaInventario';
import AbaDados from '../AbaDados/AbaDados';


export default function LateralPersoCria({roleAtiva, criaturasBatalha, criaturaSelecionadaId, onSelecionarCriatura, onAtualizarCriatura, onAdicionarCriatura, onRemoverCriatura, onLiberarLoot}) {
  const instanciaId = localStorage.getItem('instanciaAtiva') || localStorage.getItem('instanciaId');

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
        <AbaInventario instanciaId={instanciaId} />
      </Aba>
      <Aba id="Dados" titulo="Dados" icone={<Dices size={16} />} peso={3}>
        <AbaDados />
      </Aba>
    </aside>
  );
}