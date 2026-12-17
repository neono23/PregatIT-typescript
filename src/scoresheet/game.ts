import { score } from "../bowling/bowling.ts"
import { pinsLeft, type Roll } from "./scoresheet.ts"

export type Player ={
    name: string;
    rolls: Array<Roll>;
}

export type Game = {
    players: Array<Player>;
}

export type Action = 
| {type: "roll"; player: number; pins: Roll}
| {type: "undo"; player:number}
| {type: "newGame"; names: Array<string>};

export function framesDone(rolls: Array<Roll>): number{
    let i = 0;
    for(let frame = 0; frame<9; frame++){
        const first = rolls[i]
        if(first === undefined) return frame;
        if (first === 10){
            i+=1;
            continue;
        }
        if(rolls[i+1] === undefined) return frame;
        i+=2;
    }
    return pinsLeft(rolls) === null ? 10:9;
}

export function currentPlayer(game: Game): number | null{
    let turn: number | null = null;
    let fewest = Infinity;
    for( let n = 0; n<game.players.length; n++){
        const player = game.players[n];
        if(player === undefined || pinsLeft(player.rolls) === null) continue;
        const done = framesDone(player.rolls);
        if(done<fewest){
            fewest = done;
            turn = n;
        }
    }
    return turn;
}

export function winners(game: Game): Array<string>{
    if(game.players.length === 0 || currentPlayer(game)!==null)return [];
    const scores = game.players.map((p) => score(p.rolls));
    const best = Math.max(...scores);
    return game.players.filter((_, n) => scores[n] === best).map((p) => p.name);
}

export function gameReducer(game: Game, action: Action): Game{
    switch(action.type){
        case "roll": {
            if(action.player !== currentPlayer(game))return game;
            const player = game.players[action.player];
            if(player === undefined) return game;
            const left = pinsLeft(player.rolls);
            if(left === null || action.pins > left) return game;
            return {
                players: game.players.map((p,n) =>
                n === action.player ? {...p, rolls: [...p.rolls, action.pins]}: p),
            };
        }
        case "undo":
            return {
                players: game.players.map((p,n) =>
                n === action.player ? {...p, rolls: p.rolls.slice(0,-1)}: p),
            };
        case "newGame":
            return {players: action.names.map((name) => ({name, rolls:[]}))};
    }
}

export function randomRoll(left: number, random: () => number = Math.random): Roll {
  return Math.floor(random() * (left + 1)) as Roll;
}

export function simulate(game: Game, random: () => number = Math.random): Array<Action> {
  const actions: Array<Action> = [];
  let next = game;
  let turn = currentPlayer(next);
  while (turn !== null) {
    const left = pinsLeft(next.players[turn]?.rolls ?? []) ?? 0;
    const action: Action = { type: "roll", player: turn, pins: randomRoll(left, random) };
    actions.push(action);
    next = gameReducer(next, action);
    turn = currentPlayer(next);
  }
  return actions;
}