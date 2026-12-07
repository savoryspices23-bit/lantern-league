// Drawing the pitch: mown stripes, every marked line and area, the two goals with their nets, and
// the advertising boards along the touchline. It is painted once and reused every frame.
import { AREA, GOAL, PITCH, VIEW } from './config.js';
import { H, MID_Y, W } from './pitch.js';

const BOARDS = ['LANTERN LEAGUE', 'MOSS & EMBER TEA', 'KITES v HERONS', 'OLD QUAY BAKERY', 'TIDEWATER RADIO', 'PAPER MOON BIKES'];

function paintGrass(ctx) {
  const bands = 14;
  const bandWidth = W / bands;
  for (let i = 0; i < bands; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#3f9a45' : '#368c3d';
    ctx.fillRect(i * bandWidth, 0, bandWidth + 1, H);
  }
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(255,255,220,0.07)');
  shade.addColorStop(1, 'rgba(0,30,10,0.16)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
}

function paintLines(ctx) {
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, W, H);
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, MID_Y, AREA.circle, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, MID_Y, 4, 0, Math.PI * 2);
  ctx.fill();
  for (const side of [0, 1]) {
    const lineX = side === 0 ? 0 : W;
    const into = side === 0 ? 1 : -1;
    ctx.strokeRect(side === 0 ? 0 : W - AREA.boxDepth, MID_Y - AREA.boxWidth / 2, AREA.boxDepth, AREA.boxWidth);
    ctx.strokeRect(side === 0 ? 0 : W - AREA.sixDepth, MID_Y - AREA.sixWidth / 2, AREA.sixDepth, AREA.sixWidth);
    const spotX = lineX + into * AREA.spot;
    ctx.beginPath();
    ctx.arc(spotX, MID_Y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    const reach = Math.acos((AREA.boxDepth - AREA.spot) / 70);
    ctx.beginPath();
    if (side === 0) ctx.arc(spotX, MID_Y, 70, -reach, reach);
    else ctx.arc(spotX, MID_Y, 70, Math.PI - reach, Math.PI + reach);
    ctx.stroke();
    for (const cornerY of [0, H]) {
      const start = side === 0 ? (cornerY === 0 ? 0 : -Math.PI / 2) : cornerY === 0 ? Math.PI / 2 : Math.PI;
      ctx.beginPath();
      ctx.arc(lineX, cornerY, 14, start, start + Math.PI / 2);
      ctx.stroke();
    }
  }
}

function paintGoal(ctx, side) {
  const lineX = side === 0 ? 0 : W;
  const back = side === 0 ? -GOAL.depth : GOAL.depth;
  const top = MID_Y - GOAL.mouth / 2;
  const x0 = Math.min(lineX, lineX + back);
  ctx.fillStyle = 'rgba(10,30,20,0.35)';
  ctx.fillRect(x0, top, GOAL.depth, GOAL.mouth);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= GOAL.depth; x += 6) {
    ctx.moveTo(x0 + x, top);
    ctx.lineTo(x0 + x, top + GOAL.mouth);
  }
  for (let y = 0; y <= GOAL.mouth; y += 8) {
    ctx.moveTo(x0, top + y);
    ctx.lineTo(x0 + GOAL.depth, top + y);
  }
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lineX, top);
  ctx.lineTo(lineX + back, top);
  ctx.lineTo(lineX + back, top + GOAL.mouth);
  ctx.lineTo(lineX, top + GOAL.mouth);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const postY of [top, top + GOAL.mouth]) {
    ctx.beginPath();
    ctx.arc(lineX, postY, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBoards(ctx) {
  const boardWidth = W / BOARDS.length;
  ctx.font = 'bold 11px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  BOARDS.forEach((label, index) => {
    ctx.fillStyle = index % 2 === 0 ? '#15202b' : '#f3ead2';
    ctx.fillRect(index * boardWidth + 1, -17, boardWidth - 2, 13);
    ctx.fillStyle = index % 2 === 0 ? '#ffd66b' : '#243447';
    ctx.fillText(label, index * boardWidth + boardWidth / 2, -10);
  });
}

/** Paint the apron, the grass, the lines, the goals and the boards onto a canvas the size of the view. */
export function paintPitch() {
  const canvas = document.createElement('canvas');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2c6e33';
  ctx.fillRect(PITCH.left - 12, PITCH.top - 20, W + 24, H + 36);
  ctx.translate(PITCH.left, PITCH.top);
  paintGrass(ctx);
  paintLines(ctx);
  paintGoal(ctx, 0);
  paintGoal(ctx, 1);
  paintBoards(ctx);
  return canvas;
}
