// Traces de pas : l'angle (en degrés) dont chaque empreinte est tournée pour « regarder » la suivante.
// 0° = vers le haut de l'écran, 90° = vers la droite. La dernière empreinte garde la direction de l'avant-dernière.
export function stepAngles(points) {
  if (points.length < 2) return points.map(() => 0);
  const angles = points.slice(0, -1).map(([x, y], i) => {
    const [nx, ny] = points[i + 1];
    return Math.round(Math.atan2(nx - x, -(ny - y)) * 18000 / Math.PI) / 100 + 0;
  });
  return [...angles, angles.at(-1)];
}
