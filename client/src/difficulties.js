export const DIFFICULTIES = [
  { key: 'easy', label: 'Facile', icon: 'bi-flag', color: 'success', desc: 'Griglia 8x8 · 4 navi (dim. 4-5)' },
  { key: 'medium', label: 'Intermedio', icon: 'bi-exclamation-triangle-fill', color: 'warning', desc: 'Griglia 10x10 · 6 navi (dim. 3-5)' },
  { key: 'hard', label: 'Difficile', icon: 'bi-emoji-dizzy', color: 'danger', desc: 'Griglia 13x13 · 12 navi (dim. 2-4)' },
];

// derivati automaticamente da DIFFICULTIES: un solo posto da aggiornare, mai disallineati
export const difficultyLabel = Object.fromEntries(DIFFICULTIES.map(d => [d.key, d.label]));
export const difficultyColor = Object.fromEntries(DIFFICULTIES.map(d => [d.key, d.color]));