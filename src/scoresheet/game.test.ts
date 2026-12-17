import { test } from "node:test";
import assert from "node:assert/strict";
import { score } from "../bowling/bowling.ts"
import { sheet, maxScore, pinsLeft, type Roll } from "./scoresheet.ts";
import { framesDone, currentPlayer, winners, gameReducer, randomRoll, type Game, simulate} from "./game.ts"

function play(game: Game, rolls: Array<Roll>): Game {
  let next = game;
  for (const pins of rolls) {
    const turn = currentPlayer(next);
    if (turn === null) break;
    next = gameReducer(next, { type: "roll", player: turn, pins });
  }
  return next;
}

const newGame = (names: Array<string>): Game =>
    gameReducer({players: []}, {type: "newGame", names});

const rollsOf = (game: Game): Array<Array<Roll>> => game.players.map((p) => p.rolls);

test("new game: every player starts with no rolls", () =>{
    assert.deepEqual(newGame(["Ana", "Tudor"]), {
        players: [{name: "Ana", rolls: []}, {name: "Tudor", rolls: []}],
    })
});

test("framesDone counts finished frames", () => {
    assert.equal(framesDone([]), 0);
    assert.equal(framesDone([4]), 0);
    assert.equal(framesDone([4,5]), 1);
    assert.equal(framesDone([10]),1);
    assert.equal(framesDone(Array<Roll>(12).fill(10)), 10);
    assert.equal(framesDone(Array<Roll>(20).fill(10)), 10);
});

test("players take turns, one frame each", () => {
  const game = newGame(["Ana", "Tudor"]);
  assert.equal(currentPlayer(game), 0);
  assert.equal(currentPlayer(play(game, [4])), 0);
  assert.equal(currentPlayer(play(game, [4, 5])), 1);
  assert.equal(currentPlayer(play(game, [4, 5, 10])), 0);
});

test("a roll out of turn, or with too many pins, changes nothing", () => {
  const game = play(newGame(["Ana", "Tudor"]), [4]);
  assert.equal(gameReducer(game, { type: "roll", player: 1, pins: 3 }), game);
  assert.equal(gameReducer(game, { type: "roll", player: 0, pins: 7 }), game);
});

test("undo removes that player's last roll, and the old game stays the same", () => {
  const game = play(newGame(["Ana", "Tudor"]), [4, 5, 10]);
  assert.deepEqual(rollsOf(gameReducer(game, { type: "undo", player: 1 })), [[4, 5], []]);
  assert.deepEqual(rollsOf(gameReducer(game, { type: "undo", player: 0 })), [[4], [10]]);
  assert.deepEqual(rollsOf(game), [[4, 5], [10]]);
});

test("winners: nobody while playing, all the best on a tie", () => {
  const game = newGame(["Ana", "Tudor"]);
  assert.deepEqual(winners(play(game, [4])), []);
  assert.deepEqual(winners(play(game, new Array<Roll>(40).fill(1))), ["Ana", "Tudor"]);

  const anaStrikes: Array<Roll> = [];
  for (let frame = 0; frame < 9; frame++) anaStrikes.push(10, 0, 0);
  anaStrikes.push(10, 10, 10, 0, 0);
  const done = play(game, anaStrikes);
  assert.deepEqual(rollsOf(done).map((r) => score(r)), [300, 0]);
  assert.deepEqual(winners(done), ["Ana"]);
  assert.equal(currentPlayer(done), null);
});

test("simulate plays the rest of the game", () => {
  const game = newGame(["Ana", "Tudor"]);
  const done = simulate(game).reduce(gameReducer, game);
  assert.equal(currentPlayer(done), null);

  const allStrikes = simulate(game, () => 0.999).reduce(gameReducer, game);
  assert.deepEqual(allStrikes.players.map((p) => score(p.rolls)), [300, 300]);
  assert.deepEqual(winners(allStrikes), ["Ana", "Tudor"]);
});