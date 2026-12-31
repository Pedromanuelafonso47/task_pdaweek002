'use client';
import * as React from 'react';

/** Deteta suporte WebGL (para mostrar alternativa acessível quando não existe). */
// Deteção feita uma só vez: criar contextos WebGL repetidamente esgota o limite do navegador.
let webglSupport: boolean | undefined;

function detectWebGL(): boolean {
  if (webglSupport === undefined) {
    try {
      const c = document.createElement('canvas');
      webglSupport = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

const noSubscribe = () => () => {};

export function useWebGL(): boolean | null {
  // No servidor ainda não se sabe (null); o valor real entra na hidratação.
  return React.useSyncExternalStore(noSubscribe, detectWebGL, () => null);
}

export function latLngToVec3(lat: number, lng: number, r = 1): [number, number, number] {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return [-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)];
}
