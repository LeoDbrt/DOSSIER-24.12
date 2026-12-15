// Déroulé du tuto de Charly : où va la main, quand elle touche, quand le résultat s'affiche. Pur (testé sans navigateur).
// speed < 1 raccourcit tous les délais (prefers-reduced-motion : le mouvement est supprimé, l'ordre reste le même).
const MOVE = 900;   // la main glisse vers l'image
const TAP = 450;    // le doigt appuie
const SHOW = 2200;  // le résultat reste affiché

export function buildTimeline(scene, { speed = 1 } = {}) {
  const steps = [];
  let at = 400 * speed;
  for (const index of scene.taps) {
    steps.push({ type: 'move', to: index, at });
    at += MOVE * speed;
    steps.push({ type: 'tap', index, at });
    at += TAP * speed;
  }
  steps.push({ type: 'result', outcome: scene.outcome, hit: [...scene.taps], at });
  return { steps, duration: at + SHOW * speed };
}

// Identifiant de l'image d'un élément de scène : des empreintes (jeu des traces de pas) ou des symboles.
export const itemImage = (layout, id) => (layout === 'steps' ? `ui-${id}` : `symbol-${id}`);
