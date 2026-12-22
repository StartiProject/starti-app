/**
 * Medidas do padrão visual novo (piloto na Sprint 4, no `TrailCard`). Espaços numa escala de 4 px, raios e
 * tamanhos de texto com nome. Se o Product Owner aprovar o visual na review, as outras telas passam a usar estes
 * tokens na revisão de UX; até lá, só os componentes novos os usam.
 */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

export const radius = { sm: 8, md: 16, pill: 999 } as const;

export const text = {
  title: 18,
  body: 15,
  caption: 13,
} as const;
