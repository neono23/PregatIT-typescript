import { score } from "../bowling/bowling.ts";

export type Frame = {
  marks: string[];
  total: number | null;
};

export type Roll = 0|1|2|3|4|5|6|7|8|9|10

function marksFor(rolls: Array<Roll>): string[] {
  const marks: string[] = [];
  let standing = 10;
  let firstBall = true;
  for (const pins of rolls) {
    if (firstBall && pins === 10) {
      marks.push("X");
    } else if (!firstBall && pins === standing) {
      marks.push("/");
      standing = 10;
      firstBall = true;
    } else if (firstBall) {
      marks.push(String(pins));
      standing = 10 - pins;
      firstBall = false;
    } else {
      marks.push(String(pins));
      standing = 10;
      firstBall = true;
    }
  }
  return marks;
}

export function sheet(rolls: Array<Roll>): Frame[] {
  const frames: Frame[] = [];
  let total = 0;
  let i = 0;
  for (let frame = 0; frame < 10; frame++) {
    const first = rolls[i];
    const second = rolls[i + 1];
    const third = rolls[i + 2];
    if (first === undefined) {
      frames.push({ marks: [], total: null });
      continue;
    }
    if (frame === 9) {
      total += first + (second ?? 0) + (third ?? 0);
      frames.push({ marks: marksFor(rolls.slice(i, i + 3)), total });
      continue;
    }
    if (first === 10) {
      total += 10 + (second ?? 0) + (third ?? 0);
      frames.push({ marks: ["X"], total });
      i += 1;
    } else {
      total += first + (second ?? 0);
      if (first + (second ?? 0) === 10) total += third ?? 0;
      frames.push({ marks: marksFor(rolls.slice(i, i + 2)), total });
      i += 2;
    }
  }
  return frames;
}

export function pinsLeft(rolls: Array<Roll>): number | null {
  let i = 0;
  for (let frame = 0; frame < 9; frame++) {
    const first = rolls[i];
    if (first === undefined) return 10;
    if (first === 10) { i += 1; continue; }
    const second = rolls[i + 1];
    if (second === undefined) return 10 - first;
    i += 2;
  }
  const [a, b, c] = rolls.slice(i);
  if (a === undefined) return 10;
  if (b === undefined) return a === 10 ? 10 : 10 - a;
  if (c !== undefined) return null;
  if (a === 10) return b === 10 ? 10 : 10 - b;
  if (a + b === 10) return 10;
  return null;
}

export function maxScore(rolls: Array<Roll>): number {
  const best: Array<Roll> = [...rolls];
  let left = pinsLeft(best);
  while (left !== null) {
    best.push(left as Roll);
    left = pinsLeft(best);
  }
  return score(rolls);
}