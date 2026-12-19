import { useRef, useMemo, useEffect } from 'react';
import { useCylinder } from '@react-three/cannon';
import * as THREE from 'three';

import { buildCoinGeometry } from '../geometry/CoinGeometry.jsx';
import { useCoinMaterials } from '../materials/CoinMaterials.jsx';
import { useObjetoFisicoArrastavel } from '../shared/useObjetoFisicoArrastavel.js';
import { useChacoalhoMoeda } from '../shared/useChacoalho.js';

function calcularResultadoMoeda(mesh) {
   mesh.updateMatrixWorld(true);
   const q = new THREE.Quaternion();
   mesh.getWorldQuaternion(q);
   const localUp = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
   return localUp.y > 0 ? 'Cara' : 'Coroa';
}


function gerarImpulsoMoeda() {
   const angulo = Math.random() * Math.PI * 2;
   const forca  = 5 + Math.random() * 7;
   return [Math.cos(angulo) * forca, -(Math.random() * 3 + 1), Math.sin(angulo) * forca];
}

function gerarTorqueMoeda() {
   return [
      (Math.random() - 0.5) * 80,
      (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 80,
   ];
}

/**
 * Componente físico para a moeda (Cara/Coroa).
 * Para dados poliédricos, ver DadoFisico.jsx.
 */
export function MoedaFisica({ id, position = [0, 3, 0], onStopped }) {
   const meshRef = useRef(null);
   const materiaisMoeda = useCoinMaterials();
   const geometriaMoeda = useMemo(() => buildCoinGeometry(), []);
   useEffect(() => () => geometriaMoeda.dispose(), [geometriaMoeda]);

   const [ref, api] = useCylinder(() => ({
      mass: 2.8, position, args: [0.55, 0.55, 0.08, 32],
      linearDamping: 0.45, angularDamping: 0.45,
      collisionFilterGroup: 1,
      collisionFilterMask: 0,   // não colide enquanto está sendo segurado/flutuando
   }), meshRef);

   const stateFlags = useObjetoFisicoArrastavel({
      api,
      meshRef,
      position,
      tempoEsperaMs: 1400,
      gerarImpulso: gerarImpulsoMoeda,
      gerarTorque: gerarTorqueMoeda,
      calcularResultado: calcularResultadoMoeda,
      onStopped: (resultado) => onStopped && onStopped(id, resultado, 2),
      fatorArremesso: 0.35,   // menos velocidade horizontal
      maxVelocidade: 6,
      fatorGiro: 3,
      giroBase: 28,           // giro alto mesmo num arrasto leve
      saltoBase: 1.2,         // sobe um pouco, para girar no ar
   });

   useChacoalhoMoeda(api, stateFlags);

   return (
      <mesh
         ref={ref}
         onPointerDown={(e) => {
            if (stateFlags.current.lancado) return;   // deixa o clique passar
            e.stopPropagation();
            stateFlags.current.segurando = true;
         }}
      >
         {/* FIX DE PERFORMANCE VIZUAL: Encapsulado o objeto visual interno para 
             herdar a sincronia de matrizes do Cannon de forma estável e fluida */}
         <mesh 
            castShadow 
            receiveShadow
            material={materiaisMoeda} 
            geometry={geometriaMoeda} 
         />
      </mesh>
   );
}

export default MoedaFisica;