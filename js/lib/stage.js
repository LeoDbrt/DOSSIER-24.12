// Scène fixe 1920x1080 mise à l'échelle pour tenir entièrement dans la fenêtre (bandes si le format diffère).
export const STAGE_W = 1920;
export const STAGE_H = 1080;

export function fitStage(viewW, viewH) {
  const scale = Math.min(viewW / STAGE_W, viewH / STAGE_H);
  return { scale, left: (viewW - STAGE_W * scale) / 2, top: (viewH - STAGE_H * scale) / 2 };
}

export function mountStage(win, stage) {
  const apply = () => {
    const { scale, left, top } = fitStage(win.innerWidth, win.innerHeight);
    stage.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
  };
  apply();
  win.addEventListener('resize', apply);
  return () => win.removeEventListener('resize', apply);
}
