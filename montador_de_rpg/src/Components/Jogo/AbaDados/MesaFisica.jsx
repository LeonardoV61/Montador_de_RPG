import { useMemo } from 'react';
import * as THREE from 'three';
import { useBox } from '@react-three/cannon';
import { useThree } from '@react-three/fiber';

/**
 * MesaFisica.jsx
 * Responsabilidade única: cenário físico estático onde os dados/moedas rolam.
 * Inclui o chão e as paredes invisíveis que impedem os objetos de saírem da mesa.
 * A física dos objetos que rolam (dado/moeda) vive em physics/objects/DadoFisico.jsx.
 */

function ContornoVisivel({ args, position, cor }) {
   const geo = useMemo(() => {
      const box = new THREE.BoxGeometry(...args);
      const edges = new THREE.EdgesGeometry(box);
      box.dispose();
      return edges;
   }, [args]);

   return (
      <lineSegments geometry={geo} position={position} renderOrder={10}>
         <lineBasicMaterial color={cor} depthTest={false} transparent opacity={0.9} />
      </lineSegments>
   );
}

function useDimensoesMesa(margemEsqPx = 0, margemDirPx = 0) {
   const { viewport, size } = useThree();
   const unidadesPorPx = viewport.width / size.width;

   const xEsq = -viewport.width / 2 + margemEsqPx * unidadesPorPx;
   const xDir =  viewport.width / 2 - margemDirPx * unidadesPorPx;

   return {
      w: Math.max(xDir - xEsq, 4),
      d: Math.max(viewport.height * 0.9, 4),
      cx: (xEsq + xDir) / 2,   // centro horizontal da mesa
   };
}

const ALTURA_PAREDE = 8;         // FIX: era 4 — dados com impulso alto pulavam por cima
const ESPESSURA_PAREDE = 0.5;
const Y_CHAO = -0.05;            // FIX: centralizado para eliminar micro-gap nos cantos

export function ChaoMesa({ debug = false, margemEsqPx = 0, margemDirPx = 0 }) {
   const { w, d, cx } = useDimensoesMesa(margemEsqPx, margemDirPx);

   const [chaoRef] = useBox(() => ({
      type: 'Static',
      args: [w, 0.1, d],
      position: [cx, Y_CHAO, 0],
      restitution: 0.3,   // era 0.1
      friction: 0.4, 
   }), undefined, [w, d, cx]);

   return (
      <>
      <mesh ref={chaoRef} receiveShadow>
         <boxGeometry args={[w, 0.1, d]} />
         <shadowMaterial opacity={0.3} />
      </mesh>
      {debug && <ContornoVisivel args={[w, 0.1, d]} position={[cx, Y_CHAO, 0]} cor="#ff3b30" />}
      </>
   );
}

/**
 * Parede invisível única (sem mesh visível, só colisor).
 * Usada pelas 4 bordas da mesa para impedir que dados/moedas saiam da área de jogo.
 */
function ParedeInvisivel({ args, position, debug = false }) {
   const [ref] = useBox(() => ({ type: 'Static', args, position, restitution: 0.4, friction: 0.2 }));

   return (
      <>
         <mesh ref={ref} visible={false} />
         {debug && <ContornoVisivel args={args} position={position} cor="#38bdf8" />}
      </>
   );
}

/**
 * As 4 paredes invisíveis que cercam a mesa, dimensionadas conforme o viewport.
 * FIX: key={`${w}-${d}`} força remontagem dos colisores quando o viewport muda,
 * evitando desalinhamento entre colisor antigo e dimensões novas.
 */
export function ParedesMesa({ debug = false, margemEsqPx = 0, margemDirPx = 0 }) {
   const { w, d, cx } = useDimensoesMesa(margemEsqPx, margemDirPx);
   const centroY = (Y_CHAO + 0.05) + ALTURA_PAREDE / 2;
   const e = ESPESSURA_PAREDE;

   return (
      <group key={`paredes-${w}-${d}-${cx}-${debug}`}>
         {/* Norte */}
         <ParedeInvisivel debug={debug} args={[w, ALTURA_PAREDE, e]} position={[cx, centroY, -(d / 2 + e / 2)]} />
         {/* Sul */}
         <ParedeInvisivel debug={debug} args={[w, ALTURA_PAREDE, e]} position={[cx, centroY,  (d / 2 + e / 2)]} />
         {/* Leste (direita) */}
         <ParedeInvisivel debug={debug} args={[e, ALTURA_PAREDE, d]} position={[cx + w / 2 + e / 2, centroY, 0]} />
         {/* Oeste (esquerda) */}
         <ParedeInvisivel debug={debug} args={[e, ALTURA_PAREDE, d]} position={[cx - w / 2 - e / 2, centroY, 0]} />
      </group>
   );
}