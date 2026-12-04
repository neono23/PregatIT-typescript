import { test } from "node:test";
import assert from "node:assert/strict";
import { sheet, maxScore, pinsLeft, type Roll } from "./scoresheet.ts";



const marks = (rolls: Array<Roll>): Array<string> => sheet(rolls).map((f) => f.marks.join(" "));
const totals = (rolls: Array<Roll>): Array<number | null> => sheet(rolls).map((f) => f.total);
const nineStrikes: Array<Roll> = [10, 10, 10, 10, 10, 10, 10, 10, 10];
const game1: Array<Roll> = [5,5, 4,5, 8,2, 10, 0,10, 10, 6,2, 10, 4,6, 10,10];

test("no rolls: ten frames, no marks, no totals", () => {
  assert.equal(sheet([]).length, 10);
  assert.deepEqual(marks([]), Array<string>(10).fill(""));
  assert.deepEqual(totals([]), Array<null>(10).fill(null));
});

test("one roll of 5: one mark, total 5", () => {
  assert.equal(marks([5])[0], "5");
  assert.equal(totals([5])[0], 5);
  assert.equal(totals([5])[1], null);
});

test("open frame, spare, strike", () => {
  assert.equal(marks([4, 5])[0], "4 5");
  assert.equal(marks([5, 5])[0], "5 /");
  assert.equal(marks([10])[0], "X");
});

test("0, 10 is a spare, not a strike", () => {
  assert.equal(marks([0, 10])[0], "0 /");
});


test("the 10th frame", () => {
  assert.equal(marks([...nineStrikes, 10, 10, 5])[9], "X X 5");
  assert.equal(marks([...nineStrikes, 4, 6, 10])[9], "4 / X");
  assert.equal(marks([...nineStrikes, 10, 4, 6])[9], "X 4 /");
});

test("game 1 from the picture", () => {
  assert.deepEqual(marks(game1), ["5 /", "4 5", "8 /", "X", "0 /", "X", "6 2", "X", "4 /", "X X"]);
  assert.deepEqual(totals(game1), [14, 23, 43, 63, 83, 101, 109, 129, 149, 169]);
  assert.equal(maxScore(game1), 179);
});

test("maxScore: 300 for no rolls, the score for a finished game", () => {
  assert.equal(maxScore([]), 300);
  assert.equal(maxScore(Array(20).fill(1)), 20);
});

test("pinsLeft", () => {
  assert.equal(pinsLeft([4]), 6);
  assert.equal(pinsLeft([4, 6]), 10);
  assert.equal(pinsLeft(Array(20).fill(1)), null);
});