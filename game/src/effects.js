// Short-lived effects: the streak behind a fast ball, the puff of turf under a kick, and the
// confetti that falls from the stands after a goal.
import { PITCH, VIEW } from './config.js';
import { ballSpeed } from './ball.js';
import { TEAMS } from './teams.js';

export function createEffects() {
  return { trail: [], puffs: [], confetti: [] };
}

function addConfetti(effects, team, rng) {
  const colours = TEAMS[team].fans;
  for (let i = 0; i < 170; i += 1) {
    effects.confetti.push({
      x: rng() * VIEW.width,
      y: -rng() * 220,
      vx: (rng() - 0.5) * 60,
      vy: 90 + rng() * 150,
      turn: rng() * 6,
      colour: colours[i % colours.length],
      life: 3.4,
    });
  }
}

/** Age the effects one step and add the ones this step's events call for. */
export function stepEffects(world, dt) {
  const effects = world.effects;
  const ball = world.ball;
  for (const event of world.events) {
    if (event.type === 'goal') addConfetti(effects, event.team, world.rng);
    if (event.type === 'shot' || event.type === 'pass') {
      effects.puffs.push({ x: PITCH.left + ball.x, y: PITCH.top + ball.y, age: 0, size: event.type === 'shot' ? 16 : 9 });
    }
  }
  effects.trail.push({ x: PITCH.left + ball.x, y: PITCH.top + ball.y - ball.z * 0.9, fast: ballSpeed(ball) > 330 && ball.owner === null });
  if (effects.trail.length > 9) effects.trail.shift();
  for (const puff of effects.puffs) puff.age += dt;
  effects.puffs = effects.puffs.filter((puff) => puff.age < 0.35);
  for (const piece of effects.confetti) {
    piece.x += (piece.vx + Math.sin(piece.turn) * 40) * dt;
    piece.y += piece.vy * dt;
    piece.turn += dt * 7;
    piece.life -= dt;
  }
  effects.confetti = effects.confetti.filter((piece) => piece.life > 0 && piece.y < VIEW.height + 10);
}
