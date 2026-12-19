import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

function criarTexturaMoeda(texto, corTexto, corCentro, corBorda, haloTexto = null) {
   const canvas = document.createElement('canvas');
   canvas.width = 512;
   canvas.height = 512;
   const ctx = canvas.getContext('2d');

   const grad = ctx.createRadialGradient(256, 256, 35, 256, 256, 256);
   grad.addColorStop(0, corCentro);
   grad.addColorStop(1, corBorda);
   ctx.fillStyle = grad;
   ctx.fillRect(0, 0, 512, 512);

   ctx.font = 'bold 75px "Cinzel", sans-serif';
   ctx.textAlign = 'center';
   ctx.textBaseline = 'middle';

   if (haloTexto) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = 10;
      ctx.strokeStyle = haloTexto;
      ctx.strokeText(texto, 256, 256);
   }

   ctx.fillStyle = corTexto;
   ctx.fillText(texto, 256, 256);

   ctx.strokeStyle = corTexto;
   ctx.lineWidth = 16;
   ctx.beginPath();
   ctx.arc(256, 256, 210, 0, Math.PI * 2);
   ctx.stroke();

   const tex = new THREE.CanvasTexture(canvas);
   tex.colorSpace = THREE.SRGBColorSpace;
   tex.needsUpdate = true;
   return tex;
}

export function criarMateriaisMoeda() {
   const lateral = new THREE.MeshStandardMaterial({
      color: '#e6be4c',
      emissive: '#3a2806',
      emissiveIntensity: 0.45,
      roughness: 0.32,
      metalness: 0.45,
   });

   const cara = new THREE.MeshStandardMaterial({
      map: criarTexturaMoeda('CARA', '#fff8e3', '#e5ba45', '#7d5910', '#4a3206'),
      emissive: '#2b1e04',
      emissiveIntensity: 0.2,
      roughness: 0.2,
      metalness: 0.55,
   });

   // Opção de alto contraste para COROA: fundo mais claro/marfim-dourado com texto escuro + halo
   const coroa = new THREE.MeshStandardMaterial({
      map: criarTexturaMoeda('COROA', '#1b1204', '#f3df9e', '#b58926', '#fff5d1'),
      emissive: '#261b05',
      emissiveIntensity: 0.15,
      roughness: 0.24,
      metalness: 0.55,
   });

   return [lateral, cara, coroa];
}

export function useCoinMaterials() {
   const materiaisMoeda = useMemo(() => criarMateriaisMoeda(), []);

   useEffect(() => {
      return () => {
         materiaisMoeda.forEach((material) => {
            if (material.map) material.map.dispose();
            material.dispose();
         });
      };
   }, [materiaisMoeda]);

   return materiaisMoeda;
}

export default useCoinMaterials;