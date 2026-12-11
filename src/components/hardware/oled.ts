/**
 * A small software model of Cyber Buddy's 128×64 monochrome OLED face.
 * The emotion names match `ChatEmotion` / `Mood` in the robot firmware.
 * Shapes are drawn on a 128×64 canvas, then thresholded to 1-bit pixels
 * so the result looks like a real SSD1306 panel.
 */

export const OLED_W = 128;
export const OLED_H = 64;

export const emotions = [
  "idle",
  "happy",
  "sad",
  "angry",
  "sleeping",
  "curious",
  "surprised",
  "confused",
  "excited",
  "empathetic",
  "thinking",
] as const;

export type Emotion = (typeof emotions)[number];

export const emotionMeta: Record<Emotion, { label: string; source: "touch" | "chat" | "system" }> = {
  idle: { label: "Idle", source: "system" },
  happy: { label: "Happy", source: "touch" },
  sad: { label: "Sad", source: "touch" },
  angry: { label: "Angry", source: "touch" },
  sleeping: { label: "Sleeping", source: "system" },
  curious: { label: "Curious", source: "chat" },
  surprised: { label: "Surprised", source: "chat" },
  confused: { label: "Confused", source: "chat" },
  excited: { label: "Excited", source: "chat" },
  empathetic: { label: "Empathetic", source: "chat" },
  thinking: { label: "Thinking", source: "system" },
};

type Eye = {
  w: number;
  h: number;
  r: number;
  dy?: number;
  /** Top lid cover as a fraction of height at the inner / outer edge. */
  lid?: { inner: number; outer: number };
  /** Cut the bottom with an ellipse, giving a happy "^" crescent. */
  smile?: boolean;
};

type Pose = { left: Eye; right: Eye; look?: { x: number; y: number } };

const base: Eye = { w: 30, h: 28, r: 8 };

const poses: Record<Emotion, Pose> = {
  idle: { left: base, right: base },
  happy: { left: { ...base, h: 26, smile: true }, right: { ...base, h: 26, smile: true } },
  sad: {
    left: { ...base, h: 24, dy: 4, lid: { inner: 0.05, outer: 0.5 } },
    right: { ...base, h: 24, dy: 4, lid: { inner: 0.05, outer: 0.5 } },
  },
  angry: {
    left: { ...base, h: 26, lid: { inner: 0.55, outer: 0.05 } },
    right: { ...base, h: 26, lid: { inner: 0.55, outer: 0.05 } },
  },
  sleeping: { left: { w: 30, h: 3, r: 1, dy: 6 }, right: { w: 30, h: 3, r: 1, dy: 6 } },
  curious: {
    left: { ...base, h: 32, w: 31 },
    right: { ...base, h: 20, w: 28, dy: 2, lid: { inner: 0.15, outer: 0.15 } },
    look: { x: 0.5, y: -0.4 },
  },
  surprised: { left: { w: 28, h: 36, r: 14 }, right: { w: 28, h: 36, r: 14 } },
  confused: {
    left: { ...base, h: 26 },
    right: { ...base, h: 16, dy: 3, lid: { inner: 0.35, outer: 0.0 } },
    look: { x: -0.3, y: 0 },
  },
  excited: { left: { ...base, h: 28, smile: true }, right: { ...base, h: 28, smile: true } },
  empathetic: {
    left: { ...base, h: 22, dy: 2, lid: { inner: 0.0, outer: 0.3 } },
    right: { ...base, h: 22, dy: 2, lid: { inner: 0.0, outer: 0.3 } },
  },
  thinking: { left: { ...base, h: 26 }, right: { ...base, h: 26 }, look: { x: 0.7, y: -0.8 } },
};

/* 1-bit glyphs, drawn pixel by pixel after thresholding. */
const glyphs = {
  z: ["11111", "00010", "00100", "01000", "11111"],
  q: ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  heart: ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"],
  spark: ["00100", "00100", "11011", "00100", "00100"],
};

export type FrameState = {
  emotion: Emotion;
  /** Smoothed look direction, -1..1 on each axis. */
  look: { x: number; y: number };
  /** 0 = open, 1 = closed. */
  blink: number;
  /** Seconds since start, for idle animation. */
  t: number;
};

export const poseLook = (e: Emotion) => poses[e].look ?? null;

function drawGlyph(ctx: CanvasRenderingContext2D, g: string[], x: number, y: number) {
  for (let row = 0; row < g.length; row++) {
    for (let col = 0; col < g[row].length; col++) {
      if (g[row][col] === "1") ctx.fillRect(Math.round(x + col), Math.round(y + row), 1, 1);
    }
  }
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  eye: Eye,
  side: "left" | "right",
  blink: number,
) {
  const h = Math.max(2, eye.h * (1 - blink));
  const x = cx - eye.w / 2;
  const y = cy - h / 2 + (eye.dy ?? 0);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(x, y, eye.w, h, Math.min(eye.r, h / 2));
  ctx.fill();

  ctx.fillStyle = "#000";
  if (eye.lid && blink < 0.6) {
    const innerX = side === "left" ? x + eye.w : x;
    const outerX = side === "left" ? x : x + eye.w;
    ctx.beginPath();
    ctx.moveTo(innerX, y - 2);
    ctx.lineTo(outerX, y - 2);
    ctx.lineTo(outerX, y + eye.lid.outer * h);
    ctx.lineTo(innerX, y + eye.lid.inner * h);
    ctx.closePath();
    ctx.fill();
  }
  if (eye.smile && blink < 0.6) {
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 1.08, eye.w * 0.72, h * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws one frame. `scratch` must be a 128×64 2D context; the caller
 * presents it (scaled, pixelated) on screen.
 */
export function drawFrame(ctx: CanvasRenderingContext2D, s: FrameState, ink: [number, number, number]) {
  const pose = poses[s.emotion];
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, OLED_W, OLED_H);

  const bounce = s.emotion === "excited" ? Math.round(Math.sin(s.t * 9) * 2) : 0;
  const dx = s.look.x * 12;
  const dy = s.look.y * 6 + bounce;
  const blink = s.emotion === "sleeping" ? 0 : s.blink;

  drawEye(ctx, 40 + dx, 31 + dy, pose.left, "left", blink);
  drawEye(ctx, 88 + dx, 31 + dy, pose.right, "right", blink);

  // Threshold to 1-bit and tint.
  const img = ctx.getImageData(0, 0, OLED_W, OLED_H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const on = d[i] > 110;
    d[i] = on ? ink[0] : 0;
    d[i + 1] = on ? ink[1] : 0;
    d[i + 2] = on ? ink[2] : 0;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  ctx.fillStyle = `rgb(${ink[0]} ${ink[1]} ${ink[2]})`;
  switch (s.emotion) {
    case "sleeping": {
      // Three Zs drifting up and to the right.
      for (let k = 0; k < 3; k++) {
        const p = (s.t * 0.35 + k / 3) % 1;
        drawGlyph(ctx, glyphs.z, 100 + p * 14, 30 - p * 26);
      }
      break;
    }
    case "confused":
      drawGlyph(ctx, glyphs.q, 112, 4 + Math.round(Math.sin(s.t * 3)));
      break;
    case "empathetic":
      drawGlyph(ctx, glyphs.heart, 61, 52);
      break;
    case "excited": {
      if (Math.sin(s.t * 6) > -0.2) drawGlyph(ctx, glyphs.spark, 6, 6);
      if (Math.sin(s.t * 6 + 2) > -0.2) drawGlyph(ctx, glyphs.spark, 116, 50);
      break;
    }
    case "thinking": {
      const n = Math.floor(s.t * 2.5) % 4;
      for (let k = 0; k < n; k++) ctx.fillRect(56 + k * 6, 56, 3, 3);
      break;
    }
    case "angry": {
      // Little anger mark, top right.
      ctx.fillRect(114, 4, 2, 6);
      ctx.fillRect(118, 4, 2, 6);
      ctx.fillRect(112, 6, 10, 2);
      break;
    }
    case "sad": {
      const p = (s.t * 0.5) % 1;
      ctx.fillRect(26, 44 + Math.round(p * 14), 2, 3);
      break;
    }
    default:
      break;
  }
}
