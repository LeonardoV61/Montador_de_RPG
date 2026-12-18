import { useState, useRef, useEffect } from "react";
import { Upload, Save, User, Link2, Unlink, Lock, Key, Eye, EyeOff, X } from "lucide-react";
import styles from "./styles.Perfil.module.css";
import Chrome from "../../../assets/icons/google-icon.svg";
import Disc from "../../../assets/icons/discord-icon.svg";

function formatarChaveParcial(chave, digitosVisiveis = 4) {
  if (!chave) return "";
  if (chave.length <= digitosVisiveis) {
    return "•".repeat(chave.length);
  }
  const final = chave.slice(-digitosVisiveis);
  const oculto = "•".repeat(Math.min(chave.length - digitosVisiveis, 20));
  return `${oculto}${final}`;
}

export default function Perfil({ nome, setNome, imagem, setImagem, zoom, setZoom, posX, setPosX, posY, setPosY }) {
  const fileInputRef = useRef(null);

  // --- ESTADOS LOCAIS (Rascunho) ---
  const [localNome, setLocalNome] = useState(nome);
  const [localImagem, setLocalImagem] = useState(imagem);
  const [localZoom, setLocalZoom] = useState(zoom);
  const [localPosX, setLocalPosX] = useState(posX);
  const [localPosY, setLocalPosY] = useState(posY);

  // --- CHAVE DE API (GOOGLE CLOUD IA GRATUITA) ---
  const [apiKeyGoogleIa, setApiKeyGoogleIa] = useState("");
  const [mostrarApiKey, setMostrarApiKey] = useState(false);
  const [focandoApiKey, setFocandoApiKey] = useState(false);

  // --- MODAL E ESTADOS DE REDEFINIR SENHA ---
  const [modalSenhaAberto, setModalSenhaAberto] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  // --- ESTADO DE CONTAS VINCULADAS ---
  const [contas, setContas] = useState([
    { id: "google", nome: "Google", conectado: true, email: "mestre.heron@gmail.com", srcIcone: Chrome },
    { id: "discord", nome: "Discord", conectado: false, email: "", srcIcone: Disc },
  ]);

  // Sincroniza os estados locais caso os dados oficiais mudem externamente
  useEffect(() => {
    setLocalNome(nome);
    setLocalImagem(imagem);
    setLocalZoom(zoom);
    setLocalPosX(posX);
    setLocalPosY(posY);
  }, [nome, imagem, zoom, posX, posY]);

  // Carrega a chave salva localmente se existir
  useEffect(() => {
    try {
      const dadosSalvos = localStorage.getItem("perfil_rpg");
      if (dadosSalvos) {
        const parsed = JSON.parse(dadosSalvos);
        if (typeof parsed.apiKeyGoogleIa === "string") {
          setApiKeyGoogleIa(parsed.apiKeyGoogleIa);
        }
      }
    } catch {
      // ignora erro de leitura do storage
    }
  }, []);

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalImagem(reader.result);
        setLocalZoom(1);
        setLocalPosX(0);
        setLocalPosY(0);
      };
      reader.readAsDataURL(file);
    }
  }

  function handleToggleConta(id) {
    setContas((prevContas) =>
      prevContas.map((conta) => {
        if (conta.id === id) {
          return {
            ...conta,
            conectado: !conta.conectado,
            email: !conta.conectado ? `heron.${id}@grimorio.com` : "",
          };
        }
        return conta;
      })
    );
  }

  function fecharModalSenha() {
    setModalSenhaAberto(false);
    setSenhaAtual("");
    setNovaSenha("");
    setConfirmarSenha("");
  }

  function handleRedefinirSenha(e) {
    e.preventDefault();
    if (!senhaAtual || !novaSenha || !confirmarSenha) {
      alert("Por favor, preencha todos os campos de senha.");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      alert("A nova senha e a confirmação não coincidem!");
      return;
    }

    // Aqui você faria a chamada para sua API/Backend atualizar a senha de fato
    console.log("Senha alterada com sucesso. (Mock)");
    alert("Sua senha foi redefinida com sucesso!");
    fecharModalSenha();
  }

  function handleSalvar() {
    setNome(localNome);
    setImagem(localImagem);
    setZoom(localZoom);
    setPosX(localPosX);
    setPosY(localPosY);

    const apiKeyLimpa = apiKeyGoogleIa.trim();
    setApiKeyGoogleIa(apiKeyLimpa);

    const dadosPerfil = {
      nome: localNome,
      imagem: localImagem,
      zoom: localZoom,
      posX: localPosX,
      posY: localPosY,
      apiKeyGoogleIa: apiKeyLimpa,
    };
    localStorage.setItem("perfil_rpg", JSON.stringify(dadosPerfil));
    alert("Configurações do perfil salvas com sucesso!");
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.titulo}>Configurações do Perfil</h2>

      <div className={styles.cardPerfil}>
        {/* LADO ESQUERDO: ÁREA DO AVATAR */}
        <div className={styles.secaoAvatar}>
          <div className={styles.previewContainer}>
            <div className={styles.circuloAvatar}>
              <img
                src={localImagem}
                alt="Avatar Preview"
                style={{
                  transform: `translate(${localPosX}%, ${localPosY}%) scale(${localZoom})`,
                  cursor: "move",
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className={styles.btnUpload}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} /> Alterar Imagem
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className={styles.hiddenInput}
          />

          {/* Sliders de Ajuste Fino */}
          <div className={styles.controlesImagem}>
            <label>
              Zoom:
              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={localZoom}
                onChange={(e) => setLocalZoom(parseFloat(e.target.value))}
              />
            </label>
            <label>
              Posição Horizontal (X):
              <input
                type="range"
                min="-100"
                max="100"
                value={localPosX}
                onChange={(e) => setLocalPosX(parseInt(e.target.value, 10))}
              />
            </label>
            <label>
              Posição Vertical (Y):
              <input
                type="range"
                min="-100"
                max="100"
                value={localPosY}
                onChange={(e) => setLocalPosY(parseInt(e.target.value, 10))}
              />
            </label>
          </div>
        </div>

        {/* LADO DIREITO: IDENTIDADE, API IA, CONTAS E BOTÃO SALVAR */}
        <div className={styles.secaoDados}>
          {/* Bloco 1: Identidade + Acesso ao Modal de Senha */}
          <div className={styles.blocoConfig}>
            <h3 className={styles.subtituloSecao}>Identidade e Segurança</h3>
            <div className={styles.inputGroup}>
              <label htmlFor="nomeJogador">Nome de Exibição (Herói / Mestre)</label>
              <div className={styles.inputIconWrapper}>
                <User size={18} className={styles.inputIcon} />
                <input
                  id="nomeJogador"
                  type="text"
                  value={localNome}
                  onChange={(e) => setLocalNome(e.target.value.toUpperCase())}
                  placeholder="Digite seu nome de herói..."
                />
              </div>
            </div>

            <div className={styles.acaoSeguranca}>
              <button
                type="button"
                className={styles.btnSecundario}
                onClick={() => setModalSenhaAberto(true)}
              >
                <Lock size={16} /> Redefinir Senha
              </button>
            </div>
          </div>

          {/* Bloco 2: API do Google Cloud (IA Gratuita) */}
          <div className={styles.blocoConfig}>
            <h3 className={styles.subtituloSecao}>API Google Cloud (IA Gratuita)</h3>
            <div className={styles.inputGroup}>
              <label htmlFor="apiKeyGoogleIa">Chave de API (Tier Gratuito)</label>
              <div className={styles.inputIconWrapper}>
                <Key size={18} className={styles.inputIcon} />
                <input
                  id="apiKeyGoogleIa"
                  type="text"
                  value={
                    focandoApiKey || mostrarApiKey || !apiKeyGoogleIa
                      ? apiKeyGoogleIa
                      : formatarChaveParcial(apiKeyGoogleIa, 4)
                  }
                  onFocus={() => setFocandoApiKey(true)}
                  onBlur={() => setFocandoApiKey(false)}
                  onChange={(e) => setApiKeyGoogleIa(e.target.value)}
                  placeholder="Cole sua chave de API do Google Cloud..."
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  type="button"
                  className={styles.btnVisibilidade}
                  onClick={() => setMostrarApiKey((prev) => !prev)}
                  aria-label={mostrarApiKey ? "Ocultar chave de API" : "Mostrar chave completa"}
                  title={mostrarApiKey ? "Ocultar chave" : "Mostrar chave completa"}
                >
                  {mostrarApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <span className={styles.textoAjuda}>
                Os últimos caracteres ficam visíveis fora do foco para conferência rápida.
              </span>
            </div>
          </div>

          {/* Bloco 3: Lista de Vínculos de Contas */}
          <div className={styles.blocoConfig}>
            <h3 className={styles.subtituloSecao}>Vincular Contas Externas</h3>
            <div className={styles.listaContas}>
              {contas.map((conta) => (
                <div
                  key={conta.id}
                  className={`${styles.itemConta} ${conta.conectado ? styles.contaConectada : ""}`}
                >
                  <div className={styles.infoContaLeft}>
                    <img
                      src={conta.srcIcone}
                      alt={`Ícone ${conta.nome}`}
                      className={styles.iconeMidiaSVG}
                    />
                    <div>
                      <p className={styles.nomeMidia}>{conta.nome}</p>
                      <p className={styles.statusMidia}>
                        {conta.conectado ? conta.email : "Nenhuma conta vinculada"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={conta.conectado ? styles.btnDesvincular : styles.btnVincular}
                    onClick={() => handleToggleConta(conta.id)}
                  >
                    {conta.conectado ? (
                      <>
                        <Unlink size={14} /> Desvincular
                      </>
                    ) : (
                      <>
                        <Link2 size={14} /> Vincular Conta
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Botão Salvar Alinhado na parte inferior */}
          <button type="button" className={styles.btnSalvar} onClick={handleSalvar}>
            <Save size={18} /> Salvar Alterações do Perfil
          </button>
        </div>
      </div>

      {/* MODAL: REDEFINIR SENHA */}
      {modalSenhaAberto && (
        <div
          className={styles.modalBackdrop}
          onClick={fecharModalSenha}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tituloModalSenha"
        >
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 id="tituloModalSenha" className={styles.subtituloSecao}>
                Redefinir Senha
              </h3>
              <button
                type="button"
                className={styles.btnFecharModal}
                onClick={fecharModalSenha}
                aria-label="Fechar modal de senha"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRedefinirSenha} className={styles.modalForm}>
              <div className={styles.inputGroup}>
                <label htmlFor="senhaAtual">Senha Atual</label>
                <div className={styles.inputIconWrapper}>
                  <Lock size={18} className={styles.inputIcon} />
                  <input
                    id="senhaAtual"
                    type="password"
                    value={senhaAtual}
                    onChange={(e) => setSenhaAtual(e.target.value)}
                    placeholder="Sua senha atual"
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="novaSenha">Nova Senha</label>
                <div className={styles.inputIconWrapper}>
                  <Key size={18} className={styles.inputIcon} />
                  <input
                    id="novaSenha"
                    type="password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    placeholder="Sua nova senha"
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="confirmarSenha">Confirmar Nova Senha</label>
                <div className={styles.inputIconWrapper}>
                  <Key size={18} className={styles.inputIcon} />
                  <input
                    id="confirmarSenha"
                    type="password"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    placeholder="Repita a nova senha"
                  />
                </div>
              </div>

              <div className={styles.modalAcoes}>
                <button
                  type="button"
                  className={styles.btnCancelarModal}
                  onClick={fecharModalSenha}
                >
                  Cancelar
                </button>
                <button type="submit" className={styles.btnSalvarModal}>
                  Atualizar Senha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}