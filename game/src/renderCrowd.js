// Drawing the stands and the crowd in them: fans bob with their end's mood, jump and wave flags
// when their team scores, and confetti falls over the pitch.
import { PITCH, VIEW } from './config.js';

/** The concrete tiers behind the fans. */
export function drawStands(ctx) {
  ctx.fillStyle = '#1a2230';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#222c3d';
  for (let y = 4; y < PITCH.top - 22; y += 12) ctx.fillRect(0, y, VIEW.width, 6);
  for (let y = 658; y < VIEW.height; y += 12) ctx.fillRect(0, y, VIEW.width, 6);
  for (let x = 4; x < PITCH.left - 12; x += 12) ctx.fillRect(x, PITCH.top - 10, 6, PITCH.height + 20);
  for (let x = 1178; x < VIEW.width; x += 12) ctx.fillRect(x, PITCH.top - 10, 6, PITCH.height + 20);
}

/** Every fan: a body and a head, lifted by how excited that fan's end is. */
export function drawFans(ctx, crowd, time) {
  for (const fan of crowd.fans) {
    const mood = crowd.mood[fan.team];
    const hop = Math.abs(Math.sin(time * (3 + mood * 5) * fan.spring + fan.phase)) * (1 + mood * 7) * fan.spring;
    const y = fan.y - hop;
    ctx.fillStyle = fan.colour;
    ctx.fillRect(fan.x - 3.5, y, 7, 7);
    ctx.fillStyle = '#e9c9a8';
    ctx.fillRect(fan.x - 2, y - 4, 4, 4);
    if (mood > 0.7) {
      ctx.fillStyle = fan.colour;
      ctx.fillRect(fan.x - 5.5, y - 5, 2, 6);
      ctx.fillRect(fan.x + 3.5, y - 5, 2, 6);
    }
    if (fan.flag && mood > 0.45) {
      const sway = Math.sin(time * 6 + fan.phase) * 5;
      ctx.strokeStyle = '#d9d9d9';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fan.x + 4, y);
      ctx.lineTo(fan.x + 4 + sway * 0.4, y - 16);
      ctx.stroke();
      ctx.fillStyle = fan.colour;
      ctx.fillRect(fan.x + 4 + sway * 0.4, y - 16, 10 + sway * 0.3, 6);
    }
  }
}

export function drawConfetti(ctx, effects) {
  for (const piece of effects.confetti) {
    ctx.globalAlpha = Math.min(1, piece.life);
    ctx.fillStyle = piece.colour;
    ctx.fillRect(piece.x, piece.y, 5, 3 + Math.sin(piece.turn) * 2.5);
  }
  ctx.globalAlpha = 1;
}
