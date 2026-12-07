// The crowd: who sits where in the four stands, and how each end's mood rises as its team nears
// goal, erupts when the ball crosses the line and sinks when it concedes.
import { VIEW } from './config.js';
import { forwardness } from './pitch.js';
import { TEAMS } from './teams.js';

const NEUTRALS = ['#d8d2c4', '#9aa3ad', '#c9b79c', '#6f7a86'];

/** Fill one block of seats with fans; fans sit with their own end, a few neutrals among them. */
function seatBlock(fans, rng, x0, x1, y0, y1, stepX, stepY) {
  for (let y = y0; y <= y1; y += stepY) {
    for (let x = x0 + ((y / stepY) % 2) * (stepX / 2); x <= x1; x += stepX) {
      if (y < 78 && x > 428 && x < 852) continue;
      if (rng() < 0.06) continue;
      const home = x < VIEW.width / 2 ? 0 : 1;
      const team = rng() < 0.9 ? home : 1 - home;
      const neutral = rng() < 0.12;
      const palette = neutral ? NEUTRALS : TEAMS[team].fans;
      fans.push({
        x: x + (rng() - 0.5) * 3,
        y: y + (rng() - 0.5) * 2,
        team,
        colour: palette[Math.floor(rng() * palette.length)],
        phase: rng() * Math.PI * 2,
        spring: 0.6 + rng() * 0.8,
        flag: !neutral && rng() < 0.05,
      });
    }
  }
}

export function createCrowd(rng) {
  const fans = [];
  seatBlock(fans, rng, 14, 1266, 10, 102, 11, 12);
  seatBlock(fans, rng, 14, 1266, 664, 712, 11, 12);
  seatBlock(fans, rng, 10, 96, 128, 640, 12, 12);
  seatBlock(fans, rng, 1184, 1270, 128, 640, 12, 12);
  return { fans, mood: [0.14, 0.14] };
}

/** Lift or sink each end's mood from what just happened and from where the ball is. */
export function stepCrowd(world, dt) {
  const mood = world.crowd.mood;
  for (const event of world.events) {
    if (event.type === 'goal') {
      mood[event.team] = 1.5;
      mood[1 - event.team] = 0.02;
    } else if (event.type === 'shot') {
      mood[event.team] += 0.3;
      mood[1 - event.team] += 0.12;
    } else if (event.type === 'save' || event.type === 'post') {
      mood[event.team] += 0.5;
    } else if (event.type === 'tackle' || event.type === 'block') {
      mood[event.team] += 0.1;
    } else if (event.type === 'fulltime') {
      const [home, away] = world.match.score;
      if (home !== away) mood[home > away ? 0 : 1] = 1.3;
    }
  }
  const playing = world.match.phase === 'play';
  for (let team = 0; team < 2; team += 1) {
    const near = forwardness(team, world.ball.x);
    const hope = 0.14 + (playing && near > 0.68 ? (near - 0.68) * 1.5 : 0);
    const rate = mood[team] < hope ? 2.5 : world.match.phase === 'goal' && world.match.concededBy !== team ? 0.12 : 0.4;
    mood[team] += (hope - mood[team]) * Math.min(1, rate * dt);
    mood[team] = Math.min(1.5, Math.max(0, mood[team]));
  }
}
