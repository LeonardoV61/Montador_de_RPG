import { useState, useContext, useEffect } from 'react';
import styles from './styles.LateralHistorico.module.css';
import Historico from '../Historico/Historico.jsx';
import Anotacao from '../../PainelUser/Anotacao/Anotacao.jsx'; // Ferramenta de Anotações para Mestres
import Diario from '../../PainelUser/Diário/Diario.jsx';     // Diário do Jogador (Campanhas/Folhas/Edição)
import { ContextoAbasPersonagem } from '../../../pages/Jogo/Jogo.jsx';

export default function LateralHistorico({ roleAtiva }) {
   const [abaAtiva, setAbaAtiva] = useState("Chat");
   const [tituloAba, setTituloAba] = useState("Início da Sessão");

   const contextoAbas = useContext(ContextoAbasPersonagem);
   const definirAbaAberta = contextoAbas?.definirAbaAberta;


   const isMestre = roleAtiva === "mestre";
   const abaTerceira = isMestre ? "Anotacoes" : "Diario";
   const labelTerceira = isMestre ? "Anotações" : "Diário";
   const painelExpandido = abaAtiva === "Anotacoes" || abaAtiva === "Diario";

   useEffect(() => {
   if (!definirAbaAberta) return;
   definirAbaAberta("Anotacoes", abaAtiva === "Anotacoes");
   definirAbaAberta("Diario", abaAtiva === "Diario");
   }, [abaAtiva, definirAbaAberta]);


   return (
      <>
      {/* Placeholder: reserva 280px no fluxo flex, mantendo o .mapa sempre do mesmo tamanho */}
      <div className={styles.lateralPlaceholder}></div>

      {/* Barra real: absoluta, sempre visível, expande para a esquerda por cima do mapa */}
      <aside className={`${styles.lateralHistorico} ${painelExpandido ? styles.expandido : ""}`}>
         <div className={styles.historicoAbas}>
            <button
               type="button"
               className={`${styles.historicoAba} ${abaAtiva === "Chat" ? styles.ativo : ""}`}
               onClick={() => {
               setAbaAtiva("Chat");
               setTituloAba("Início da Sessão");
               }}
            >
               Chat
            </button>

            <button
               type="button"
               className={`${styles.historicoAba} ${abaAtiva === "Roll" ? styles.ativo : ""}`}
               onClick={() => {
               setAbaAtiva("Roll");
               setTituloAba("Histórico");
               }}
            >
               Rolagens
            </button>

            <button
               type="button"
               className={`${styles.historicoAba} ${abaAtiva === abaTerceira ? styles.ativo : ""}`}
               onClick={() => {
               setAbaAtiva(abaTerceira);
               setTituloAba(labelTerceira);
               }}
            >
               {labelTerceira}
            </button>
         </div>

         {painelExpandido ? (
            <div className={`${styles.containerAnotacaoDinamica} modoJogoHistorico`}>
               {isMestre ? (
               <Anotacao modoJogo={true} />
               ) : (
               <Diario modoJogo={true} />
               )}
            </div>
         ) : (
            <div className={styles.historicoConteudo}>
               <Historico aba={abaAtiva} titulo={tituloAba} />
            </div>
         )}
      </aside>
      </>
   );
}