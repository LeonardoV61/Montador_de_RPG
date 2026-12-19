import { useRef, useMemo } from 'react';
import { useBox, useConvexPolyhedron } from '@react-three/cannon';
import * as THREE from 'three';

import { SOLIDS_GEOMETRY } from '../geometry/SolidsGeometry.jsx';
import { usePolyhedronData } from '../collider/Polyhedron.jsx';
import { determinarFaceSuperior } from '../orientation/GetTopFace.jsx';
import { useDiceMaterials } from '../materials/DiceMaterials.jsx';
import { useObjetoFisicoArrastavel } from '../shared/useObjetoFisicoArrastavel.js';
import { useChacoalho } from '../shared/useChacoalho.js';

function gerarImpulsoDado(massa) {
   const angulo = Math.random() * Math.PI * 2;
   const velocidade = 9 + Math.random() * 7;          // velocidade horizontal desejada
   return [
      Math.cos(angulo) * velocidade * massa,
      -(1 + Math.random() * 3) * massa,                // pouco para baixo
      Math.sin(angulo) * velocidade * massa,
   ];
}

function gerarTorqueDado(massa) {
   const f = 18 * massa;
   return [(Math.random() - 0.5) * f, (Math.random() - 0.5) * f, (Math.random() - 0.5) * f];
}

/**
 * Componente físico para dados poliédricos: d4, d6, d8, d10, d12, d20.
 * Para a moeda, ver MoedaFisica.jsx.
 */
export function DadoFisico({ id, lados = 6, position = [0, 3, 0], onStopped }) {
   const meshRef = useRef(null);

   const arrayMateriais = useDiceMaterials(lados);
   const geometriaBase = useMemo(() => {
      const construtor = SOLIDS_GEOMETRY[lados];
      return construtor ? construtor() : new THREE.BoxGeometry(0.75, 0.75, 0.75);
   }, [lados]);
   const dadosCannon = usePolyhedronData(lados !== 6 ? geometriaBase : null);

   // D10 (trapezoedro): damping suave, dorme rápido para evitar quiques nas arestas
   // D12 (dodecaedro): damping médio
   // Demais: padrão
   const linearDamping  = lados === 10 ? 0.15 : lados === 12 ? 0.25 : 0.18;
   const angularDamping = lados === 10 ? 0.30 : lados === 12 ? 0.45 : 0.35;
   const sleepSpeedLimit = lados === 10 ? 0.3  : 0.1;
   const massa           = lados === 10 ? 5.0  : lados === 6  ? 3.5  : 4.2;

   const [ref, api] = lados === 6
      ? useBox(() => ({
            mass: massa, position, args: [0.75, 0.75, 0.75],
            linearDamping, angularDamping, allowSleep: true, sleepSpeedLimit,
            collisionFilterGroup: 1,
            collisionFilterMask: 0,   // não colide enquanto está sendo segurado/flutuando
         }), meshRef)
      : useConvexPolyhedron(() => ({
            mass: massa, position,
            args: [dadosCannon?.vertices || [], dadosCannon?.faces || []],
            linearDamping, angularDamping, allowSleep: true, sleepSpeedLimit,
            collisionFilterGroup: 1,
            collisionFilterMask: 0,   // não colide enquanto está sendo segurado/flutuando
         }), meshRef);

   const stateFlags = useObjetoFisicoArrastavel({
      api,
      meshRef,
      position,
      tempoEsperaMs: 1000,
      gerarImpulso: () => gerarImpulsoDado(massa),
      gerarTorque:  () => gerarTorqueDado(massa),
      calcularResultado: (mesh) => determinarFaceSuperior(meshRef.current, lados),
      onStopped: (resultado) => onStopped && onStopped(id, resultado, lados),
   });

   useChacoalho(api, stateFlags);

   return (
      <mesh
         ref={ref}
         onPointerDown={(e) => {
            if (stateFlags.current.lancado) return;   // deixa o clique passar
            e.stopPropagation();
            stateFlags.current.segurando = true;
         }}
      >
         {/* O objeto visual isolado que herda as transformações físicas do Cannon */}
         <mesh 
            ref={meshRef} 
            castShadow 
            receiveShadow
            material={arrayMateriais}
         >
            {/* CORREÇÃO CRÍTICA: Se lados for 6, renderiza a boxGeometry nativa sem falhar na primitiva. 
                Caso contrário, renderiza os poliedros complexos do SOLIDS_GEOMETRY */}
            {lados === 6 ? (
               <boxGeometry args={[0.75, 0.75, 0.75]} />
            ) : (
               geometriaBase && <primitive object={geometriaBase} attach="geometry" />
            )}
         </mesh>
      </mesh>
   );
}


export default DadoFisico;