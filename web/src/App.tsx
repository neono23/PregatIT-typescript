import { useReducer, useState, useEffect } from 'react';
import Scoresheet from './Scoresheet.tsx';
import { pinsLeft, type Roll } from '../../src/scoresheet/scoresheet.ts';
import {currentPlayer, gameReducer, winners, randomRoll, simulate} from "../../src/scoresheet/game.ts";
import './App.css';

const pinButtons: Array<Roll> = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function App(){
  const [game, dispatch] = useReducer(gameReducer, {players: []});
  const [namesInput, setNamesInput] = useState('Ana, Tudor');
  const [autoPlay, setAutoPlay] = useState(false);

  const turn = currentPlayer(game);
  const player = turn === null ? undefined : game.players[turn];
  const left = player ? pinsLeft(player.rolls) : null;
  const ultimateWinner = winners(game);

  const title = ultimateWinner.length > 0 ?
  `Winner: ${ultimateWinner.join(', ')}`
  : player ? `${player.name} is bowling` : 'Bowling';

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (!autoPlay || turn === null || left === null) return;
    const timer = setTimeout(() => {
      dispatch({ type: 'roll', player: turn, pins: randomRoll(left) });
    }, 500);
    return () => clearTimeout(timer);
  }, [autoPlay, turn, left, game]);

  function roll(pins: Roll){
    if(turn !== null) dispatch({type: 'roll', player: turn,pins});
  }

  function simulateGame(){
    for (const action of simulate(game)) dispatch(action);
  }

  function rollRandom(){
    if(left === null)return;
    roll(randomRoll(left));
  }

  function startGame(){
    const names = namesInput.split(',').map((n) => n.trim())
    .filter((n) => n !== '');
    if(names.length > 0) dispatch({type: 'newGame', names});
    setAutoPlay(false);
  }

   return (
    <main>
      <h1>Bowling</h1>

      <form onSubmit={(e) => { e.preventDefault(); startGame(); }}>
        <label>
          Players (comma separated):{' '}
          <input value={namesInput} onChange={(e) => setNamesInput(e.target.value)} />
        </label>
        <button type="submit">New game</button>
      </form>

      {game.players.map((p, n) => (
        <div key={n} className={n === turn ? 'player current' : 'player'}>
          <Scoresheet lane={n + 1} name={p.name} rolls={p.rolls} />
          <button
            disabled={p.rolls.length === 0}
            onClick={() => dispatch({ type: 'undo', player: n })}
          >
            Undo {p.name}
          </button>
        </div>
      ))}

      {player && left !== null && (
        <>
          <p>{player.name}: {left} pins standing</p>
          <div className="buttons">
            {pinButtons.map((pins) => (
              <button key={pins} disabled={pins > left} onClick={() => roll(pins)}>
                {pins}
              </button>
            ))}
            <button onClick={rollRandom}>Random</button>
            <button onClick={() => setAutoPlay(!autoPlay)}>{autoPlay ? 'Pause' : 'Simulate step by step'}</button>
            <button disabled={turn === null} onClick={simulateGame}>Simulate game</button>
          </div>
        </>
      )}

      {ultimateWinner.length > 0 && (
        <p className="winner">
          {ultimateWinner.length > 1 ? 'Tie: ' : 'Winner: '}{ultimateWinner.join(', ')}
        </p>
      )}
    </main>
  );
}