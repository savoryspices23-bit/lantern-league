// Drawing the players and the ball: kits, running legs, shadows, the ball's height and streak, the
// ring and stamina arc under the controlled player, and the aim line with its shot charge.
import { BALL, PITCH } from './config.js';
import { TEAMS } from './teams.js';

/** Players are drawn larger than their footprint so the kits read from the stands. */
const FIGURE_SCALE = 1.5;

function drawShadow(ctx, x, y, rx, ry, alpha) {
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** One player seen from above and a little behind: boots, shorts, shirt with its trim, head and hair. */
function drawPlayer(ctx, p) {
  const kit = TEAMS[p.team];
  const x = PITCH.left + p.x;
  const y = PITCH.top + p.y;
  const down = p.stun > 0 || p.slide > 0;
  const fx = Math.cos(p.face);
  const fy = Math.sin(p.face);
  const swing = Math.sin(p.stride) * 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(FIGURE_SCALE, FIGURE_SCALE);
  ctx.translate(-x, -y);
  drawShadow(ctx, x, y + 3, down ? 14 : 10, 5, 0.28);
  ctx.fillStyle = '#16181d';
  for (const side of [-1, 1]) {
    const reach = down ? 9 : swing * side;
    ctx.beginPath();
    ctx.ellipse(x + fx * reach - fy * 4 * side, y + fy * reach * 0.7 + fx * 3 * side, 3.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const lift = down ? 5 : 9;
  ctx.fillStyle = kit.shorts;
  ctx.beginPath();
  ctx.ellipse(x, y - lift + 5, 7.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const shirt = p.role === 'keeper' ? kit.keeper : kit.shirt;
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.ellipse(x, y - lift, 9, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  if (p.role !== 'keeper') {
    ctx.strokeStyle = kit.trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (p.team === 0) {
      ctx.moveTo(x - 6, y - lift - 4);
      ctx.lineTo(x + 6, y - lift + 4);
    } else {
      ctx.moveTo(x - 8, y - lift);
      ctx.lineTo(x + 8, y - lift);
    }
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 12, y - lift - 2, 4, 4);
    ctx.fillRect(x + 8, y - lift - 2, 4, 4);
  }
  const headX = x + fx * 2;
  const headY = y - lift - 9 + fy * 1.5;
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(headX, headY, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(headX - fx * 1.5, headY - fy * 1.5 - 1, 4.6, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.restore();
}

/** The ball: a shadow on the grass, the ball lifted above it by its height, and a streak when it flies. */
function drawBall(ctx, ball, effects) {
  const x = PITCH.left + ball.x;
  const groundY = PITCH.top + ball.y;
  const y = groundY - ball.z * 0.9;
  const trail = effects.trail;
  for (let i = 1; i < trail.length; i += 1) {
    if (!trail[i].fast) continue;
    ctx.strokeStyle = `rgba(255,255,255,${(i / trail.length) * 0.5})`;
    ctx.lineWidth = 2 + (i / trail.length) * 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
    ctx.lineTo(trail[i].x, trail[i].y);
    ctx.stroke();
  }
  drawShadow(ctx, x + ball.z * 0.25, groundY + 2, Math.max(2.5, 6 - ball.z * 0.04), Math.max(1.5, 3 - ball.z * 0.02), 0.35);
  const radius = BALL.radius + ball.z * 0.035;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#11151c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e8442e';
  for (let i = 0; i < 3; i += 1) {
    const turn = ball.spin + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(x + Math.cos(turn) * radius * 0.5, y + Math.sin(turn) * radius * 0.5, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The ring, name and stamina arc that mark the player the human controls. */
function drawControlMarker(ctx, p) {
  const x = PITCH.left + p.x;
  const y = PITCH.top + p.y;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 21, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = p.stamina > 0.35 ? '#7dff8a' : '#ff6b4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 26, 13, 0, Math.PI * 0.5 - Math.PI * p.stamina, Math.PI * 0.5 + Math.PI * p.stamina);
  ctx.stroke();
  ctx.font = 'bold 13px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  const label = `${p.number} ${p.name}`;
  ctx.strokeText(label, x, y - 42);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, x, y - 42);
}

/** The dotted aim line from the ball, and the charge meter filling beside the shooter. */
function drawAim(ctx, world, p) {
  const x = PITCH.left + world.ball.x;
  const y = PITCH.top + world.ball.y;
  if (world.mouseAim) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(PITCH.left + world.aim.x, PITCH.top + world.aim.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (world.charge > 0) {
    const px = PITCH.left + p.x - 22;
    const py = PITCH.top + p.y + 16;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(px, py, 44, 7);
    ctx.fillStyle = world.charge > 0.75 ? '#ff5a3c' : world.charge > 0.4 ? '#ffd24a' : '#7dff8a';
    ctx.fillRect(px + 1, py + 1, 42 * world.charge, 5);
  }
}

/** Draw the kick puffs, then every player and the ball from the far touchline to the near one. */
export function drawPlayersAndBall(ctx, world) {
  for (const puff of world.effects.puffs) {
    ctx.strokeStyle = `rgba(255,255,255,${0.6 - puff.age * 1.7})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(puff.x, puff.y, puff.size * (0.4 + puff.age * 3), puff.size * (0.2 + puff.age * 1.5), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const human = world.controlled;
  if (human !== null) drawControlMarker(ctx, human);
  const order = world.players.slice().sort((a, b) => a.y - b.y);
  let ballDrawn = false;
  for (const p of order) {
    if (!ballDrawn && world.ball.y < p.y) {
      drawBall(ctx, world.ball, world.effects);
      ballDrawn = true;
    }
    drawPlayer(ctx, p);
  }
  if (!ballDrawn) drawBall(ctx, world.ball, world.effects);
  if (human !== null && world.ball.owner === human) drawAim(ctx, world, human);
}
