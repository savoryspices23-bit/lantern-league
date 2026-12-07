// Drawing the screens that sit over the pitch: the title with its controls, the half-time card, the
// pause card, and the full-time card with the result, the scorers and the match stats.
import { MATCH, VIEW } from './config.js';
import { resultLine } from './match.js';
import { TEAMS } from './teams.js';

const FONT = 'Trebuchet MS, Verdana, sans-serif';
const CONTROLS = [
  ['W A S D / arrows', 'run'],
  ['Shift', 'sprint (spends stamina)'],
  ['Left click / J', 'pass toward the mouse'],
  ['Hold right click / Space', 'charge a shot: more power, more lift'],
  ['Space off the ball', 'slide tackle'],
  ['Q / E / Tab', 'switch player'],
];

function card(ctx, width, height) {
  const x = (VIEW.width - width) / 2;
  const y = (VIEW.height - height) / 2 + 20;
  ctx.fillStyle = 'rgba(8,12,20,0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(12,16,24,0.93)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 16);
  ctx.fill();
  ctx.fillStyle = TEAMS[0].shirt;
  ctx.fillRect(x, y + height - 8, width / 2, 8);
  ctx.fillStyle = TEAMS[1].shirt;
  ctx.fillRect(x + width / 2, y + height - 8, width / 2, 8);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  return { x, y };
}

function scoreLine(ctx, match, y) {
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(`${TEAMS[0].name}  ${match.score[0]} – ${match.score[1]}  ${TEAMS[1].name}`, VIEW.width / 2, y);
}

export function drawTitleScreen(ctx, time) {
  const { y } = card(ctx, 640, 400);
  ctx.fillStyle = '#ffd66b';
  ctx.font = `bold 58px ${FONT}`;
  ctx.fillText('LANTERN LEAGUE', VIEW.width / 2, y + 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('Saffron Kites  v  Indigo Herons  ·  six-a-side under the lights', VIEW.width / 2, y + 108);
  ctx.font = `14px ${FONT}`;
  CONTROLS.forEach(([keys, what], index) => {
    const rowY = y + 150 + index * 26;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd66b';
    ctx.fillText(keys, VIEW.width / 2 - 14, rowY);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#dfe6ee';
    ctx.fillText(what, VIEW.width / 2 + 14, rowY);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(255,255,255,${0.65 + Math.sin(time * 4) * 0.35})`;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('Press ENTER or click to kick off', VIEW.width / 2, y + 340);
  ctx.fillStyle = '#9fb0c3';
  ctx.font = `12px ${FONT}`;
  ctx.fillText(`You play the Kites, attacking the right goal. Two halves of ${MATCH.halfSeconds} seconds.`, VIEW.width / 2, y + 368);
}

export function drawHalfTimeScreen(ctx, match) {
  const { y } = card(ctx, 620, 150);
  ctx.fillStyle = '#ffd66b';
  ctx.font = `bold 36px ${FONT}`;
  ctx.fillText('HALF TIME', VIEW.width / 2, y + 48);
  scoreLine(ctx, match, y + 100);
}

export function drawPauseScreen(ctx) {
  const { y } = card(ctx, 420, 120);
  ctx.fillStyle = '#ffd66b';
  ctx.font = `bold 36px ${FONT}`;
  ctx.fillText('PAUSED', VIEW.width / 2, y + 48);
  ctx.fillStyle = '#dfe6ee';
  ctx.font = `14px ${FONT}`;
  ctx.fillText('Press P to play on', VIEW.width / 2, y + 88);
}

/** One row of the full-time stats table: the Kites' figure, the label, the Herons' figure. */
function statRow(ctx, label, home, away, y) {
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText(String(home), VIEW.width / 2 - 150, y);
  ctx.fillText(String(away), VIEW.width / 2 + 150, y);
  ctx.fillStyle = '#9fb0c3';
  ctx.font = `13px ${FONT}`;
  ctx.fillText(label, VIEW.width / 2, y);
}

export function drawFullTimeScreen(ctx, match, time) {
  const { y } = card(ctx, 800, 430);
  ctx.fillStyle = '#ffd66b';
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText('FULL TIME', VIEW.width / 2, y + 44);
  scoreLine(ctx, match, y + 96);
  ctx.fillStyle = '#7dff8a';
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText(resultLine(match, TEAMS), VIEW.width / 2, y + 132);
  const scorers = match.goals.map((goal) => {
    const minute = Math.floor(((goal.half - 1) + goal.clock / MATCH.halfSeconds) * MATCH.shownMinutes) + 1;
    return `${goal.name} ${minute}' (${TEAMS[goal.team].short})`;
  });
  ctx.fillStyle = '#dfe6ee';
  ctx.font = `12px ${FONT}`;
  ctx.fillText(scorers.length > 0 ? scorers.slice(0, 7).join('   ·   ') : 'No goals today', VIEW.width / 2, y + 162);
  const stats = match.stats;
  const total = stats.possession[0] + stats.possession[1] || 1;
  const share = Math.round((stats.possession[0] / total) * 100);
  statRow(ctx, 'SHOTS', stats.shots[0], stats.shots[1], y + 204);
  statRow(ctx, 'PASSES', stats.passes[0], stats.passes[1], y + 234);
  statRow(ctx, 'TACKLES WON', stats.tackles[0], stats.tackles[1], y + 264);
  statRow(ctx, 'SAVES', stats.saves[0], stats.saves[1], y + 294);
  statRow(ctx, 'POSSESSION', `${share}%`, `${100 - share}%`, y + 324);
  ctx.fillStyle = `rgba(255,255,255,${0.65 + Math.sin(time * 4) * 0.35})`;
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('Press ENTER or click for a rematch', VIEW.width / 2, y + 380);
}
