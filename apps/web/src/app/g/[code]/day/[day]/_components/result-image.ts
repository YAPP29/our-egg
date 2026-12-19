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
  const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`);
  const text = (value: string, x: number, y: number, size: number, weight: number, fill = "white") => {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = fill;
    ctx.fillText(value, x, y);
  };

  ctx.fillStyle = color("neutral-900");
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  let y = 250;
  text(`우리들의 알 · DAY ${day}`, PAD, y, 36, 600, color("neutral-400"));
  y += 70;
  text("가장 다사다난했을 것 같은 사람", PAD, y, 48, 700);
  y += 130;
  ctx.font = `800 104px ${family}`;
  text(wrap(ctx, result.winners.join(", "), INNER, 1)[0], PAD, y, 104, 800);
  y += 50;

  const photo = result.topAnswer?.photo ? await loadImage(result.topAnswer.photo) : null;
  if (photo) {
    drawCover(ctx, photo, PAD, y, INNER, 560);
    y += 560;
  }
  if (result.topAnswer) {
    y += 80;
    ctx.font = `500 44px ${family}`;
    for (const line of wrap(ctx, result.topAnswer.text, INNER, 3)) {
      text(line, PAD, y, 44, 500);
      y += 64;
    }
  }

  const friends = (await Promise.all(result.friendPhotos.slice(0, 4).map((f) => loadImage(f.photo)))).filter((i) => i !== null);
  friends.forEach((image, i) => drawCover(ctx, image, PAD + i * 222, y, 198, 198));
  if (friends.length) y += 198;

  y += 60;
  for (const bar of result.bars.slice(0, 5)) {
    ctx.font = `700 34px ${family}`;
    text(wrap(ctx, bar.name, 150, 1)[0], PAD, y + 30, 34, 700);
    ctx.fillStyle = color("neutral-700");
    ctx.fillRect(PAD + 170, y, INNER - 270, 40);
    ctx.fillStyle = "white";
    ctx.fillRect(PAD + 170, y, ((INNER - 270) * bar.percent) / 100, 40);
    text(`${bar.count}표`, WIDTH - PAD - 70, y + 30, 34, 500, color("neutral-300"));
    y += 68;
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("결과 카드를 만들지 못했어요");
  return new File([blob], `our-egg-day${day}.png`, { type: "image/png" });
}
