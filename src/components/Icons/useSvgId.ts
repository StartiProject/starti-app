import { useId } from 'react';

/**
 * Prefixo único para os ids de gradiente de um SVG. Na web, dois SVGs iguais na página (o logo do login, que
 * fica montado por baixo, e o do topo) dividiriam o mesmo id, e o navegador pintaria com o do SVG oculto.
 */
export function useSvgId(): string {
  return 'svg' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}
