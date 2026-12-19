import type { VoteResult } from "@/lib/store";

// 인스타 스토리 크기의 결과 카드를 브라우저에서 그린다.
const WIDTH = 1080;
const HEIGHT = 1920;
const PAD = 96;
const INNER = WIDTH - PAD * 2;

async function loadImage(src: string): Promise<HTMLImageElement | null> {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  return image.decode().then(() => image, () => null);
}

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 32);
  ctx.clip();
  ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
  ctx.restore();
}

/** 글자 단위로 줄을 나누고, 넘치면 마지막 줄을 줄임표로 끝낸다. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const lines = [""];
  for (const char of text.replace(/\s+/g, " ")) {
    const last = lines.length - 1;
    if (ctx.measureText(lines[last] + char).width <= width) lines[last] += char;
    else if (lines.length < maxLines) lines.push(char.trim());
    else {
      lines[last] = `${lines[last].slice(0, -1)}…`;
      break;
    }
  }
  return lines;
}

export async function drawResultImage(day: number, result: VoteResult): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const family = getComputedStyle(document.body).fontFamily;
  // 화면과 같은 색을 쓰려고 Tailwind 색 변수를 읽는다.
  const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
  const text = (value: string, x: number, y: number, size: number, weight: number, fill: string, align: CanvasTextAlign = "center") => {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  };
  const CENTER = WIDTH / 2;

  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const sky = await loadImage("/design/bg.webp");
  if (sky) ctx.drawImage(sky, 0, 0, WIDTH, (WIDTH * sky.naturalHeight) / sky.naturalWidth);

  text(`콕콕 · DAY ${day}`, CENTER, 200, 36, 700, color("ink"));
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.roundRect(CENTER - 190, 240, 380, 84, 42);
  ctx.fill();
  text("올해의 다사다난상", CENTER, 298, 46, 700, color("award"));
  ctx.font = `700 92px ${family}`;
  text(wrap(ctx, result.winners.join(", "), INNER, 1)[0], CENTER, 430, 92, 700, color("ink"));
  let y = 490;

  const photo = result.topAnswer?.photo ? await loadImage(result.topAnswer.photo) : null;
  if (photo) {
    drawCover(ctx, photo, PAD, y, INNER, 500);
    y += 500;
  }
  if (result.topAnswer) {
    y += 86;
    ctx.font = `500 44px ${family}`;
    for (const line of wrap(ctx, `“${result.topAnswer.text}”`, INNER, 3)) {
      text(line, CENTER, y, 44, 500, color("ink"));
      y += 62;
    }
  }

  const friends = (await Promise.all(result.friendPhotos.slice(0, 3).map((f) => loadImage(f.photo)))).filter((i) => i !== null);
  const left = CENTER - (friends.length * 270 - 36) / 2;
  friends.forEach((image, i) => drawCover(ctx, image, left + i * 270, y, 234, 234));
  if (friends.length) y += 234;

  y += 80;
  for (const bar of result.bars.slice(0, 5)) {
    const top = bar.count === result.bars[0].count;
    ctx.font = `700 40px ${family}`;
    text(wrap(ctx, bar.name, 200, 1)[0], PAD, y, 40, 700, color("ink"), "left");
    ctx.fillStyle = color(top ? "dot" : "sub");
    for (let i = 0; i < Math.min(bar.count, 11); i++) {
      ctx.beginPath();
      ctx.arc(PAD + 240 + i * 48, y - 14, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    text(`${bar.count}표`, WIDTH - PAD, y, 40, 700, color(top ? "award" : "sub"), "right");
    y += 64;
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("결과 카드를 만들지 못했어요");
  return new File([blob], `our-egg-day${day}.png`, { type: "image/png" });
}
