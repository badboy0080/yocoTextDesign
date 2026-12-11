// 画出三种手绘分隔，深色笔和浅色笔各一张。透明底，给预览和复制稿用。
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WIDTH = 1600;
const HEIGHT = 112;
const DARK = [63, 74, 60];
const LIGHT = [226, 232, 220];

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function stamp(data, x, y, radius, rgb) {
  const reach = Math.ceil(radius);
  const left = Math.max(0, Math.floor(x - reach));
  const right = Math.min(WIDTH - 1, Math.ceil(x + reach));
  const top = Math.max(0, Math.floor(y - reach));
  const bottom = Math.min(HEIGHT - 1, Math.ceil(y + reach));
  for (let yy = top; yy <= bottom; yy += 1) {
    for (let xx = left; xx <= right; xx += 1) {
      const dx = xx + 0.5 - x;
      const dy = yy + 0.5 - y;
      const dist = Math.hypot(dx, dy);
      if (dist >= radius) continue;
      const edge = radius - dist;
      const alpha = edge >= 1 ? 1 : edge;
      const index = (yy * WIDTH + xx) * 4;
      const source = alpha;
      const dest = data[index + 3] / 255;
      const out = source + dest * (1 - source);
      if (out <= 0) continue;
      for (let channel = 0; channel < 3; channel += 1) {
        data[index + channel] = Math.round((rgb[channel] * source + data[index + channel] * dest * (1 - source)) / out);
      }
      data[index + 3] = Math.round(out * 255);
    }
  }
}

function stroke(data, points, rgb, radius) {
  const radiusAt = typeof radius === "function" ? radius : () => radius;
  for (let index = 1; index < points.length; index += 1) {
    const [x0, y0] = points[index - 1];
    const [x1, y1] = points[index];
    const length = Math.hypot(x1 - x0, y1 - y0) || 1;
    const steps = Math.max(1, Math.ceil(length / 0.7));
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const pressure = radiusAt(x) * (0.9 + 0.1 * Math.sin(x * 0.17 + y));
      stamp(data, x, y, pressure, rgb);
    }
  }
}

function sample(fn, from, to, step) {
  const points = [];
  for (let x = from; x <= to; x += step) points.push([x, fn(x)]);
  if (points[points.length - 1][0] !== to) points.push([to, fn(to)]);
  return points;
}

function jitter(seed, amp) {
  const rand = mulberry32(seed);
  const knots = Array.from({ length: 18 }, () => (rand() - 0.5) * 2 * amp);
  return (x) => {
    const t = (x / WIDTH) * (knots.length - 1);
    const index = Math.min(knots.length - 2, Math.floor(t));
    const mix = t - index;
    return knots[index] * (1 - mix) + knots[index + 1] * mix;
  };
}

function parallelPoints() {
  const tiltA = jitter(11, 5);
  const tiltB = jitter(29, 4.2);
  const upper = (x) => {
    const t = x / WIDTH;
    return 40 + (t - 0.45) * 7
      + Math.sin(t * Math.PI * 2.15 + 0.4) * 5.5
      + Math.sin(t * Math.PI * 6.4) * 2.1
      + tiltA(x);
  };
  const lower = (x) => {
    const t = x / WIDTH;
    return 74 - (t - 0.5) * 6
      + Math.sin(t * Math.PI * 1.7 + 1.8) * 4.6
      + Math.sin(t * Math.PI * 7.1 + 0.6) * 1.8
      + tiltB(x);
  };
  return [upper, lower].map((fn) => sample(fn, 36, WIDTH - 36, 4));
}

function coilPoints() {
  const turns = 14;
  const pad = 48;
  const span = WIDTH - pad * 2;
  const points = [];
  const steps = turns * 48;
  for (let index = 0; index <= steps; index += 1) {
    const u = index / steps;
    const angle = u * Math.PI * 2 * turns;
    const x = pad + u * span + Math.cos(angle) * 14;
    const y = 56 + Math.sin(angle) * 24 + Math.sin(u * Math.PI * 3) * 2;
    points.push([x, y]);
  }
  return [points];
}

function taperPoints() {
  const lefts = [22, 46, 70, 92];
  const tip = 56;
  return lefts.map((y0, index) => {
    const wobble = jitter(70 + index * 9, 2.4);
    const fn = (x) => {
      const t = (x - 48) / (WIDTH - 96);
      const pinch = t ** 1.45;
      return y0 + (tip - y0) * pinch + wobble(x) * (1 - t);
    };
    return sample(fn, 48, WIDTH - 36, 4);
  });
}

function paint(paths, rgb, radius) {
  const data = new Uint8Array(WIDTH * HEIGHT * 4);
  const widthOf = radius || (() => 3.15);
  paths.forEach((points) => stroke(data, points, rgb, widthOf));
  return data;
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) {
    crc ^= bytes[index];
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, payload) {
  const body = Buffer.concat([Buffer.from(type), payload]);
  const head = Buffer.alloc(4);
  head.writeUInt32BE(body.length - 4, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([head, body, crc]);
}

function encodePng(data) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(WIDTH, 0);
  ihdr.writeUInt32BE(HEIGHT, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((WIDTH * 4 + 1) * HEIGHT);
  for (let y = 0; y < HEIGHT; y += 1) {
    const row = y * (WIDTH * 4 + 1);
    raw[row] = 0;
    data.subarray(y * WIDTH * 4, (y + 1) * WIDTH * 4).forEach((value, index) => {
      raw[row + 1 + index] = value;
    });
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const kinds = {
  parallel: { build: parallelPoints, radius: () => 2.7 },
  coil: { build: coilPoints, radius: () => 2.85 },
  taper: {
    build: taperPoints,
    radius: (x) => {
      const t = Math.min(1, Math.max(0, (x - 48) / (WIDTH - 96)));
      return 2.9 * (1 - t * 0.72);
    },
  },
};

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/doodle");
mkdirSync(dir, { recursive: true });
for (const [name, kind] of Object.entries(kinds)) {
  const paths = kind.build();
  writeFileSync(path.join(dir, `${name}.png`), encodePng(paint(paths, DARK, kind.radius)));
  writeFileSync(path.join(dir, `${name}-light.png`), encodePng(paint(paths, LIGHT, kind.radius)));
  console.log(name);
}
