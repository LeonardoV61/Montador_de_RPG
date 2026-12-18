import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import NavBarJogadores from './navBarP';
import logo from '../../assets/Hydra.png';
import styles from './styles.navBarG.module.css';

const STATUS_SESSAO = {
  ativa: {
    label: 'Sessão ativa',
    classe: styles.pontoAtivo,
    textoSecundario: null,
  },
  pausada: {
    label: 'Sessão pausada',
    classe: styles.pontoPausado,
    textoSecundario: 'Pausada',
  },
  conectando: {
    label: 'Reconectando à sessão',
    classe: styles.pontoConectando,
    textoSecundario: 'Reconectando…',
  },
  encerrada: {
    label: 'Sessão encerrada',
    classe: styles.pontoEncerrado,
    textoSecundario: 'Encerrada',
  },
};

export default function NavBarJogo({
  roleAtiva,
  tituloSessao = 'Sessão IV · A Marcha do Bastião Perdido',
  statusSessao = 'ativa',
  participantes,
  modoBatalha = false,
  onAlternarModoMapa,
  onAlterarStatusSessao,
}) {
  const [abaAtiva, setAbaAtiva] = useState('Mapa');
  const [configAberta, setConfigAberta] = useState(false);
  const [acessibilidade, setAcessibilidade] = useState({
    tamanhoFonte: 'normal', // 'pequena' | 'normal' | 'grande'
    daltonismo: 'nenhum', // 'nenhum' | 'protanopia' | 'deuteranopia' | 'tritanopia'
  });

  const popoverRef = useRef(null);
  const botaoConfigRef = useRef(null);

  const infoStatus = STATUS_SESSAO[statusSessao] || STATUS_SESSAO.ativa;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fonte = acessibilidade.tamanhoFonte;
    root.dataset.daltonismo = acessibilidade.daltonismo;
  }, [acessibilidade]);

  useEffect(() => {
    if (!configAberta) return undefined;

    const aoClicarFora = (e) => {
      const alvo = e.target;
      if (
        popoverRef.current?.contains(alvo) ||
        botaoConfigRef.current?.contains(alvo)
      ) {
        return;
      }
      setConfigAberta(false);
      setAbaAtiva('Mapa');
    };

    const aoApertarEsc = (e) => {
      if (e.key === 'Escape') {
        setConfigAberta(false);
        setAbaAtiva('Mapa');
      }
    };

    document.addEventListener('mousedown', aoClicarFora);
    document.addEventListener('keydown', aoApertarEsc);
    return () => {
      document.removeEventListener('mousedown', aoClicarFora);
      document.removeEventListener('keydown', aoApertarEsc);
    };
  }, [configAberta]);

  function handleClickMapa() {
    setAbaAtiva('Mapa');
    setConfigAberta(false);
    onAlternarModoMapa?.();
  }

  function handleClickPontoSessao() {
    if (roleAtiva !== 'mestre' || !onAlterarStatusSessao) return;
    const proximo = statusSessao === 'ativa' ? 'pausada' : 'ativa';
    onAlterarStatusSessao(proximo);
  }

  return (
    <>
      <header className={styles.navBar}>
        <div className={styles.logo}>
          <Link to="/menu">
            <img src={logo} alt="Logo Hydra" className={styles.logoImg} />
          </Link>
          <span>Bastionland</span>
        </div>

        <div className={styles.titulo} title={infoStatus.label}>
          <button
            type="button"
            className={`${styles.pontoSessao} ${infoStatus.classe}`}
            role="status"
            aria-label={infoStatus.label}
            onClick={handleClickPontoSessao}
            disabled={roleAtiva !== 'mestre' || !onAlterarStatusSessao}
            style={{
              border: 'none',
              padding: 0,
              cursor:
                roleAtiva === 'mestre' && onAlterarStatusSessao
                  ? 'pointer'
                  : 'default',
            }}
          />
          <span>{tituloSessao}</span>
          {infoStatus.textoSecundario && (
            <span className={styles.badgeStatus}>{infoStatus.textoSecundario}</span>
          )}
        </div>

        <div className={styles.grupoDireita}>
          <NavBarJogadores participantes={participantes} />
          <div className={styles.botoes}>
            {roleAtiva === 'mestre' && (
              <button
                type="button"
                className={`${styles.botao} ${
                  abaAtiva === 'Mapa' && !configAberta ? styles.ativo : ''
                }`}
                onClick={handleClickMapa}
                title="Alternar modo do mapa"
              >
                {modoBatalha ? 'Hex' : 'Mapa'}
              </button>
            )}
            <button
              ref={botaoConfigRef}
              type="button"
              className={`${styles.botao} ${configAberta ? styles.ativo : ''}`}
              onClick={() => {
                const proximo = !configAberta;
                setConfigAberta(proximo);
                setAbaAtiva(proximo ? 'Config' : 'Mapa');
              }}
              title="Configurações e acessibilidade"
              aria-expanded={configAberta}
            >
              ⚙
            </button>
          </div>
        </div>
      </header>

      {configAberta && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-modal="true"
          aria-label="Configurações de acessibilidade"
          style={{
            position: 'fixed',
            top: '52px',
            right: '16px',
            zIndex: 2000,
            width: '280px',
            background: '#14120e',
            border: '1px solid var(--dourado, #c9a227)',
            borderRadius: '8px',
            padding: '14px',
            color: '#f2ebd9',
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.7)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <strong style={{ fontSize: '0.85rem' }}>Acessibilidade</strong>
            <button
              type="button"
              onClick={() => {
                setConfigAberta(false);
                setAbaAtiva('Mapa');
              }}
              aria-label="Fechar configurações"
            >
              ✕
            </button>
          </div>

          <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '8px' }}>
            Tamanho da fonte
            <select
              value={acessibilidade.tamanhoFonte}
              onChange={(e) =>
                setAcessibilidade((prev) => ({
                  ...prev,
                  tamanhoFonte: e.target.value,
                }))
              }
              style={{ width: '100%', marginTop: '4px' }}
            >
              <option value="pequena">Pequena</option>
              <option value="normal">Normal</option>
              <option value="grande">Grande</option>
            </select>
          </label>

          <label style={{ display: 'block', fontSize: '0.75rem' }}>
            Modo de daltonismo
            <select
              value={acessibilidade.daltonismo}
              onChange={(e) =>
                setAcessibilidade((prev) => ({
                  ...prev,
                  daltonismo: e.target.value,
                }))
              }
              style={{ width: '100%', marginTop: '4px' }}
            >
              <option value="nenhum">Nenhum</option>
              <option value="protanopia">Protanopia</option>
              <option value="deuteranopia">Deuteranopia</option>
              <option value="tritanopia">Tritanopia</option>
            </select>
          </label>
        </div>
      )}
    </>
  );
}