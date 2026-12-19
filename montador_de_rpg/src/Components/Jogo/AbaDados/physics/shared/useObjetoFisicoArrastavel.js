import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Hook compartilhado: segura com o mouse, mede a velocidade do arrasto
 * e a aplica ao soltar como VELOCIDADE (independe da massa do objeto).
 */
export function useObjetoFisicoArrastavel({
   api,
   meshRef,
   position,
   tempoEsperaMs = 1000,
   gerarImpulso,
   gerarTorque,
   calcularResultado,
   onStopped,
   fatorArremesso = 0.55,   // era 0.8
   maxVelocidade = 10,      // era 16
   fatorGiro = 1.8, 
   giroBase = 0,           // giro extra independente da velocidade (rad/s)
   saltoBase = 0,           // era 2.2
   limiteArrasto = 1.5,  // abaixo disso conta como clique sem arremesso
}) {
   const velocityRef = useRef([0, 0, 0]);
   const angularVelocityRef = useRef([0, 0, 0]);
   const stateFlags = useRef({
      segurando: false, lancado: false, calculado: false,
      tempoLancamento: 0, tempoSim: 0,
   });
   const { viewport } = useThree();

   const framesParadoRef = useRef(0);
   const jaSegurando = useRef(false);

   const posicaoAnteriorMouse = useRef(new THREE.Vector3());
   const velocidadeArrastoMouse = useRef(new THREE.Vector3());

   // Refs para não recriar o listener a cada render
   const gerarImpulsoRef = useRef(gerarImpulso);
   const gerarTorqueRef = useRef(gerarTorque);
   gerarImpulsoRef.current = gerarImpulso;
   gerarTorqueRef.current = gerarTorque;

   useEffect(() => {
      const unsubV = api.velocity.subscribe(v => { velocityRef.current = v; });
      const unsubA = api.angularVelocity.subscribe(av => { angularVelocityRef.current = av; });
      return () => { unsubV(); unsubA(); };
   }, [api]);

   useEffect(() => {
      const soltar = () => {
         if (!stateFlags.current.segurando || stateFlags.current.lancado) return;
         stateFlags.current.lancado = true;
         stateFlags.current.tempoSim = 0;
         api.collisionFilterMask?.set(1);
         stateFlags.current.segurando = false;
         stateFlags.current.tempoLancamento = performance.now();
         framesParadoRef.current = 0;

         const vx0 = velocidadeArrastoMouse.current.x * fatorArremesso;
         const vz0 = velocidadeArrastoMouse.current.z * fatorArremesso;
         const forca = Math.hypot(vx0, vz0);

         if (forca > limiteArrasto) {
            const escala = forca > maxVelocidade ? maxVelocidade / forca : 1;
            const vx = vx0 * escala;
            const vz = vz0 * escala;
            const vel = Math.min(forca, maxVelocidade);
            const vy = Math.min(1 + vel * 0.08, 3) + saltoBase;

            // eixo de giro horizontal, perpendicular à direção do arremesso
            const mag = Math.hypot(vx, vz) || 1;
            const gx = vz / mag;
            const gz = -vx / mag;
            const giro = vel * fatorGiro + giroBase;

            api.velocity.set(vx, vy, vz);
            api.angularVelocity.set(
               gx * giro + (Math.random() - 0.5) * 8,
               (Math.random() - 0.5) * 6,
               gz * giro + (Math.random() - 0.5) * 8
            );
         } else {
            // Clique sem arrasto: usa o lançamento aleatório do objeto
            api.applyImpulse(gerarImpulsoRef.current(), [0, 0, 0]);
            api.angularVelocity.set(...gerarTorqueRef.current());
         }
      };
      window.addEventListener('pointerup', soltar);
      return () => window.removeEventListener('pointerup', soltar);
   }, [api, fatorArremesso, maxVelocidade, fatorGiro, limiteArrasto]);

   useFrame((state, delta) => {
      const current = stateFlags.current;

      if (current.lancado) {
         current.tempoSim += Math.min(delta, 0.05) * 1000;
         const tempoDecorrido = current.tempoSim;
      
         if (!current.calculado && tempoDecorrido > tempoEsperaMs) {
            const v = velocityRef.current;
            const av = angularVelocityRef.current;
            const speed = Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
            const rotSpeed = Math.sqrt(av[0] ** 2 + av[1] ** 2 + av[2] ** 2);

            const estaParado = speed < 0.05 && rotSpeed < 0.05;
            const estourouTempoMaximo = tempoDecorrido > 6000;

            if (estaParado) framesParadoRef.current += 1;
            else framesParadoRef.current = 0;

            if (framesParadoRef.current >= 5 || estourouTempoMaximo) {
               current.calculado = true;
               api.velocity.set(0, 0, 0);
               api.angularVelocity.set(0, 0, 0);
               const resultado = calcularResultado(meshRef.current);
               if (onStopped) onStopped(resultado);
            }
         }
         return;
      }

      if (current.segurando) {
         const proximaX = (state.mouse.x * viewport.width) / 1.8;
         const proximaZ = -(state.mouse.y * viewport.height) / 1.8;

         if (!jaSegurando.current) {
            // Primeiro frame: evita o pico de velocidade vindo da posição de spawn
            jaSegurando.current = true;
            posicaoAnteriorMouse.current.set(proximaX, 2.2, proximaZ);
            velocidadeArrastoMouse.current.set(0, 0, 0);
         } else {
            const dt = Math.max(delta, 0.001);
            const alfa = 1 - Math.exp(-dt / 0.06);   // média móvel de ~60 ms
            const instX = (proximaX - posicaoAnteriorMouse.current.x) / dt;
            const instZ = (proximaZ - posicaoAnteriorMouse.current.z) / dt;
            velocidadeArrastoMouse.current.x += (instX - velocidadeArrastoMouse.current.x) * alfa;
            velocidadeArrastoMouse.current.z += (instZ - velocidadeArrastoMouse.current.z) * alfa;
            posicaoAnteriorMouse.current.set(proximaX, 2.2, proximaZ);
         }

         api.position.set(proximaX, 2.2, proximaZ);
         api.velocity.set(0, 0, 0);
         api.angularVelocity.set(0, 0, 0);
      } else {
         jaSegurando.current = false;

         const t = state.clock.getElapsedTime();
         const flutuarX = position[0];
         const flutuarY = position[1] + Math.cos(t * 1.5) * 0.05;
         const flutuarZ = position[2];

         api.position.set(flutuarX, flutuarY, flutuarZ);
         posicaoAnteriorMouse.current.set(flutuarX, flutuarY, flutuarZ);
         velocidadeArrastoMouse.current.set(0, 0, 0);

         api.velocity.set(0, 0, 0);
         api.angularVelocity.set(0, 0, 0);
      }
   });

   return stateFlags;
}

export default useObjetoFisicoArrastavel;