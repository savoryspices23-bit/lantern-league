// Drawing the head-up display: the scoreboard with its clock, the possession bar, the controlled
// player's stamina panel, the restart call, the goal banner and the controls reminder.
import { VIEW } from './config.js';
import { shownClock } from './match.js';
import { TEAMS } from './teams.js';

const FONT = 'Trebuchet MS, Verdana, sans-serif';

function roundedPanel(ctx, x, y, width, height, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

/** The scoreboard: both clubs with their kit colours, the score, the clock and which half it is. */
function drawScoreboard(ctx, match) {
  const x = 432;
  roundedPanel(ctx, x, 6, 416, 70, 10, 'rgba(12,16,24,0.94)');
  ctx.textBaseline = 'middle';
  TEAMS.forEach((team, index) => {
    const left = index === 0;
    ctx.fillStyle = team.shirt;
    ctx.fillRect(left ? x + 10 : x + 394, 14, 12, 34);
    ctx.fillStyle = team.trim;
    ctx.fillRect(left ? x + 10 : x + 394, 27, 12, 8);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 20px ${FONT}`;
    ctx.textAlign = left ? 'left' : 'right';
    ctx.fillText(team.short, left ? x + 30 : x + 386, 32);
    ctx.font = `bold 34px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(match.score[index]), left ? x + 150 : x + 266, 33);
  });
  roundedPanel(ctx, x + 172, 12, 72, 30, 6, '#f3ead2');
  ctx.fillStyle = '#15202b';
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(shownClock(match), x + 208, 28);
  ctx.fillStyle = '#ffd66b';
  ctx.font = `bold 11px ${FONT}`;
  const label = match.phase === 'fulltime' ? 'FULL TIME' : match.phase === 'halftime' ? 'HALF TIME' : match.half === 1 ? '1ST HALF' : '2ND HALF';
  ctx.fillText(label, x + 208, 52);
  const [home, away] = match.stats.possession;
  const share = home + away > 0 ? home / (home + away) : 0.5;
  ctx.fillStyle = TEAMS[1].shirt;
  ctx.fillRect(x + 10, 64, 396, 5);
  ctx.fillStyle = TEAMS[0].shirt;
  ctx.fillRect(x + 10, 64, 396 * share, 5);
}

/** The panel naming the player under control, with his stamina bar. */
function drawStaminaPanel(ctx, p) {
  roundedPanel(ctx, 12, 8, 190, 46, 8, 'rgba(12,16,24,0.9)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText(`${p.number}  ${p.name.toUpperCase()}`, 22, 22);
  ctx.fillStyle = '#9fb0c3';
  ctx.font = `bold 9px ${FONT}`;
  ctx.fillText('STAMINA', 22, 40);
  ctx.fillStyle = '#2b3545';
  ctx.fillRect(72, 35, 120, 9);
  ctx.fillStyle = p.stamina > 0.35 ? '#7dff8a' : '#ff6b4a';
  ctx.fillRect(72, 35, 120 * p.stamina, 9);
}

function drawControlsHint(ctx) {
  roundedPanel(ctx, 250, 694, 780, 22, 8, 'rgba(12,16,24,0.82)');
  ctx.fillStyle = '#e8edf4';
  ctx.font = `11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WASD run   ·   Shift sprint   ·   Click / J pass   ·   hold Right-click / Space shoot   ·   Space slide tackle   ·   Q switch   ·   P pause', 640, 705);
}

/** The big banner across the pitch after a goal, with the scorer's name. */
function drawGoalBanner(ctx, match) {
  const team = TEAMS[1 - match.concededBy];
  const pop = Math.min(1, match.timer * 4);
  ctx.save();
  ctx.translate(VIEW.width / 2, 250);
  ctx.scale(0.6 + pop * 0.4, 0.6 + pop * 0.4);
  roundedPanel(ctx, -250, -58, 500, 116, 14, 'rgba(12,16,24,0.88)');
  ctx.fillStyle = team.shirt;
  ctx.fillRect(-250, 44, 500, 8);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 62px ${FONT}`;
  ctx.fillText('GOAL!', 0, -12);
  ctx.fillStyle = '#ffd66b';
  ctx.font = `bold 17px ${FONT}`;
  const who = match.scorer === null ? 'own goal' : `${match.scorer.number} ${match.scorer.name}`;
  ctx.fillText(`${who}  ·  ${team.name}`, 0, 30);
  ctx.restore();
}

function drawRestartCall(ctx, restart) {
  const team = TEAMS[restart.taker.team];
  roundedPanel(ctx, 540, 132, 200, 26, 8, 'rgba(12,16,24,0.85)');
  ctx.fillStyle = team.shirt;
  ctx.fillRect(546, 138, 8, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${restart.kind.toUpperCase()}  ·  ${team.short}`, 646, 146);
}

export function drawHud(ctx, world) {
  const match = world.match;
  drawScoreboard(ctx, match);
  if (world.controlled !== null) drawStaminaPanel(ctx, world.controlled);
  if (match.phase === 'restart') drawRestartCall(ctx, match.restart);
  if (match.phase === 'goal') drawGoalBanner(ctx, match);
  if (match.phase !== 'title' && match.phase !== 'fulltime') drawControlsHint(ctx);
}
