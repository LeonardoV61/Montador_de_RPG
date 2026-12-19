import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

function suave(x) {
   const t = Math.min(Math.max(x, 0), 1);
   return t * t * (3 - 2 * t);
}

function normalizar(v) {
   const len = Math.hypot(v[0], v[1], v[2]) || 1;
   return [v[0] / len, v[1] / len, v[2] / len];
}

function candidata(pesos) {
   return normalizar([
      (Math.random() - 0.5) * 2 * pesos[0],
      (Math.random() - 0.5) * 2 * pesos[1],
      (Math.random() - 0.5) * 2 * pesos[2],
   ]);
}

// Escolhe a direção mais diferente das últimas (ignora o sinal: eixo oposto também conta como repetido)
function escolherDirecao(pesos, historico) {
   let melhor = null;
   let melhorScore = Infinity;
   for (let i = 0; i < 10; i++) {
      const c = candidata(pesos);
      let score = 0;
      historico.forEach((h, idx) => {
         const dot = Math.abs(c[0] * h[0] + c[1] * h[1] + c[2] * h[2]);
         score = Math.max(score, dot * (idx === 0 ? 1 : 0.8));
      });
      if (score < melhorScore) {
         melhorScore = score;
         melhor = c;
      }
   }
   return melhor;
}

function perpendicular(dir) {
   const r = candidata([1, 1, 1]);
   return normalizar([
      dir[1] * r[2] - dir[2] * r[1],
      dir[2] * r[0] - dir[0] * r[2],
      dir[0] * r[1] - dir[1] * r[0],
   ]);
}

const lerp = (a, b) => a + Math.random() * (b - a);

function novoTrecho(t, historico, cfg) {
   const longo = Math.random() < cfg.chanceLongo;
   const dir = escolherDirecao(cfg.pesos, historico);
   const perp = perpendicular(dir);
   return {
      inicio: t,
      duracao: longo ? lerp(cfg.longoMin, cfg.longoMax) : lerp(cfg.duracaoMin, cfg.duracaoMax),
      dir,
      vec: [
         dir[0] + perp[0] * cfg.mistura,
         dir[1] + perp[1] * cfg.mistura,
         dir[2] + perp[2] * cfg.mistura,
      ],
      forca: 0.7 + Math.random() * 0.6,
      faseRuido: Math.random() * 10,
   };
}

/**
 * Chacoalho para dados poliédricos.
 */
export function useChacoalho(
   api,
   stateFlags,
   {
      intensidade = 20,
      duracaoMin = 0.10,
      duracaoMax = 0.25,
      longoMin = 0.30,
      longoMax = 0.45,
      chanceLongo = 0.18,
      transicao = 0.02,
      mistura = 0.35,
      pesos = [1, 1, 1],
      empurrao = 1,
   } = {}
) {
   const trecho = useRef(null);
   const anterior = useRef(null);
   const historico = useRef([]);
   const ativo = useRef(false);
   const atual = useRef([0, 0, 0]);

   useFrame((state, delta) => {
      const f = stateFlags.current;
      const segurando = f.segurando && !f.lancado;

      if (!segurando) {
         ativo.current = false;
         atual.current = [0, 0, 0];
         return;
      }

      const t = state.clock.elapsedTime;
      const cfg = { duracaoMin, duracaoMax, longoMin, longoMax, chanceLongo, mistura, pesos };

      if (!ativo.current || !trecho.current) {
         ativo.current = true;
         anterior.current = null;
         historico.current = [];
         trecho.current = novoTrecho(t, historico.current, cfg);
         historico.current = [trecho.current.dir];
      }

      let cur = trecho.current;
      if (t - cur.inicio >= cur.duracao) {
         anterior.current = cur;
         trecho.current = cur = novoTrecho(t, historico.current, cfg);
         historico.current = [cur.dir, ...historico.current].slice(0, 3);
      }

      const idade = t - cur.inicio;
      const p = idade / cur.duracao;
      const entrada = suave(idade / transicao);
      const forcaTrecho = cur.forca * (0.65 + 0.35 * Math.sin(Math.PI * p));

      const giroAtual = cur.vec.map((d, i) => {
         const desvio = 0.15 * Math.sin(t * 2.3 + cur.faseRuido + i * 2.1);
         return (d + desvio) * intensidade * forcaTrecho;
      });

      let alvo = giroAtual;
      if (anterior.current) {
         const a = anterior.current;
         const giroAnt = a.vec.map((d) => d * intensidade * a.forca * 0.65);
         alvo = giroAtual.map((v, i) => giroAnt[i] + (v - giroAnt[i]) * entrada);
      }

      const k = 1 - Math.exp(-40 * delta);
      atual.current = atual.current.map((v, i) => v + (alvo[i] - v) * k);

      api.angularVelocity.set(...atual.current);
      api.velocity.set(
         cur.dir[0] * empurrao * entrada,
         Math.abs(cur.dir[1]) * empurrao * 0.5 * entrada,
         cur.dir[2] * empurrao * entrada
      );
   });
}

/**
 * Chacoalho linear para a moeda.
 * A moeda gira de ponta a ponta em torno de um eixo horizontal que vai derivando devagar.
 * O sentido do giro só inverte de vez em quando, e de forma suave.
 */
export function useChacoalhoMoeda(
   api,
   stateFlags,
   {
      velocidade = 15,      // giro de ponta a ponta (rad/s)
      deriva = 2.4,         // quão rápido o eixo gira no plano horizontal (rad/s)
      pulso = 0.3,          // variação lenta da velocidade (0 = constante)
      trocaSentidoMin = 0.5,
      trocaSentidoMax = 1.2,
      empurrao = 0.3,
   } = {}
) {
   const estado = useRef(null);

   useFrame((state, delta) => {
      const f = stateFlags.current;
      const segurando = f.segurando && !f.lancado;

      if (!segurando) {
         estado.current = null;
         return;
      }

      const t = state.clock.elapsedTime;

      if (!estado.current) {
         estado.current = {
            angulo: Math.random() * Math.PI * 2,
            sentido: Math.random() < 0.5 ? 1 : -1,
            sentidoAtual: 0,
            proximaTroca: t + lerp(trocaSentidoMin, trocaSentidoMax),
            fase: Math.random() * 10,
         };
      }

      const e = estado.current;

      e.angulo += delta * deriva * (0.7 + 0.3 * Math.sin(t * 1.3 + e.fase));

      if (t >= e.proximaTroca) {
         e.sentido = -e.sentido;
         e.proximaTroca = t + lerp(trocaSentidoMin, trocaSentidoMax);
      }
      e.sentidoAtual += (e.sentido - e.sentidoAtual) * (1 - Math.exp(-9 * delta));

      const vel = velocidade * (1 + pulso * Math.sin(t * 3.4 + e.fase)) * e.sentidoAtual;

      api.angularVelocity.set(
         Math.cos(e.angulo) * vel,
         Math.sin(t * 1.7 + e.fase) * 1.5,
         Math.sin(e.angulo) * vel
      );
      api.velocity.set(
         Math.cos(e.angulo + 1.57) * empurrao * 0.4,
         Math.abs(Math.sin(t * 8 + e.fase)) * empurrao,
         Math.sin(e.angulo + 1.57) * empurrao * 0.4
      );
   });
}