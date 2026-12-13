import type { HookTrait, ResultProfile } from '../game/types';

function loadSvgImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let y = startY;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export async function renderShareCardPng(
  profile: ResultProfile,
  choices: readonly HookTrait[]
): Promise<Blob> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context');
  }

  // Stage background (#EEF0F2)
  ctx.fillStyle = '#EEF0F2';
  ctx.fillRect(0, 0, width, height);

  // Outer card (#FFFFFF with 24px*scale radius)
  const cardX = 72;
  const cardY = 72;
  const cardW = width - 144;
  const cardH = height - 144;
  const cardR = 48;

  // Soft shadow
  ctx.save();
  ctx.shadowColor = 'rgba(13, 15, 18, 0.12)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Crisp hairline border
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.strokeStyle = '#E3E5E8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top strawberry accent bar (clean geometric strip inset inside card)
  ctx.fillStyle = '#D7192F';
  drawRoundedRect(ctx, cardX + 64, cardY + 64, 96, 12, 6);
  ctx.fill();

  // Kicker label
  ctx.fillStyle = '#696F79';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('scroll stopper showdown', cardX + 64, cardY + 96);

  // Official flat Jammie mascot sticker
  try {
    const mascotImg = await loadSvgImage(profile.mascotAsset);
    const mascotSize = 270;
    ctx.drawImage(
      mascotImg,
      width / 2 - mascotSize / 2,
      cardY + 180,
      mascotSize,
      mascotSize
    );
  } catch {
    // Continue cleanly if SVG rasterization is unavailable
  }

  // Result display title
  ctx.fillStyle = '#0D0F12';
  ctx.textAlign = 'center';
  ctx.font = '900 116px "Sofia Sans Extra Condensed", sans-serif';
  ctx.fillText(profile.title.toLowerCase(), width / 2, cardY + 496);

  // Short description
  ctx.fillStyle = '#23272E';
  ctx.font = '500 38px "Hanken Grotesk", sans-serif';
  const afterDescY = wrapText(
    ctx,
    profile.shortDescription,
    width / 2,
    cardY + 644,
    cardW - 160,
    54
  );

  // Optional 3-pick strip
  if (choices.length === 3) {
    ctx.fillStyle = '#696F79';
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText(`picks · ${choices.join(' · ')}`, width / 2, afterDescY + 24);
  }

  // Divider line
  const footerTop = cardY + cardH - 250;
  ctx.strokeStyle = '#EDEFF1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cardX + 64, footerTop);
  ctx.lineTo(cardX + cardW - 64, footerTop);
  ctx.stroke();

  // Invitation to play
  ctx.fillStyle = '#474C55';
  ctx.font = '600 30px "Hanken Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'Your turn — see what stops your scroll in under a minute.',
    width / 2,
    footerTop + 44
  );

  // Attribution: "Made with Jammie" + official lid mark
  try {
    const lidImg = await loadSvgImage('/jammie/mark-lid.svg');
    const lidSize = 44;
    const labelText = 'Made with Jammie';
    ctx.font = '700 30px "Hanken Grotesk", sans-serif';
    const textW = ctx.measureText(labelText).width;
    const totalW = lidSize + 14 + textW;
    const startX = width / 2 - totalW / 2;
    ctx.drawImage(lidImg, startX, footerTop + 116, lidSize, lidSize);
    ctx.fillStyle = '#B3122A';
    ctx.textAlign = 'left';
    ctx.fillText(labelText, startX + lidSize + 14, footerTop + 123);
  } catch {
    ctx.fillStyle = '#B3122A';
    ctx.font = '700 30px "Hanken Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Made with Jammie', width / 2, footerTop + 123);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode PNG'));
        }
      },
      'image/png',
      1
    );
  });
}

export async function downloadShareCardImage(
  profile: ResultProfile,
  choices: readonly HookTrait[]
): Promise<void> {
  const blob = await renderShareCardPng(profile, choices);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${profile.id}-jammie.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
