import Phaser from 'phaser';

/** Distanza massima (pixel) tra l'arco vero e i trattini che lo disegnano: così piccola non si vede. */
const MAX_ERROR = 0.2;
/** Più di così non serve nemmeno per il cerchio enorme della tempesta (trattini per un giro completo). */
const MAX_STEPS = 128;

/** In quanti trattini dividere un arco di raggio `radius` che gira di `sweep` radianti. */
function stepsFor(radius: number, sweep: number): number {
  const step = 2 * Math.acos(1 - Math.min(0.5, MAX_ERROR / Math.max(0.5, radius)));
  return Phaser.Math.Clamp(Math.ceil(sweep / step), 2, MAX_STEPS);
}

/**
 * Phaser divide ogni arco in 100 trattini, anche gli angolini da 4 pixel: un rettangolo arrotondato diventa
 * un poligono di 400 punti da ricalcolare a ogni fotogramma (era il 70% del lavoro del telefono in partita).
 * Qui ogni arco si divide solo in quanti trattini servono per vederlo tondo: stesso disegno, molta meno fatica.
 * Vale per tutte le forme del gioco. Da chiamare una volta sola, all'avvio.
 */
export function useLightArcs(): void {
  const proto = Phaser.GameObjects.Graphics.prototype;
  const TAU = Math.PI * 2;
  proto.arc = function (x, y, radius, startAngle, endAngle, anticlockwise = false) {
    // quanto gira l'arco: le stesse regole di Phaser
    let sweep = endAngle - startAngle;
    if (anticlockwise) {
      if (sweep < -TAU) sweep = -TAU;
      else if (sweep > 0) sweep = -TAU + (sweep % TAU);
    } else if (sweep > TAU) sweep = TAU;
    else if (sweep < 0) sweep = TAU + (sweep % TAU);
    const steps = stepsFor(radius, Math.abs(sweep));
    for (let i = 0; i <= steps; i++) {
      const a = startAngle + (sweep * i) / steps;
      this.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
    }
    return this;
  };
}
