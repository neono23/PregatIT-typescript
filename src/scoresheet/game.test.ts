import { test } from "node:test";
import assert from "node:assert/strict";
import { sheet, maxScore, pinsLeft, type Roll } from "./scoresheet.ts";
import { framesDone, currentPlayer, winners, gameReducer, randomRoll, type Game} from "./game.ts"

const newGame = (names: Array<string>): Game =>
    gameReducer({players: []}, {type: "newGame", names});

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