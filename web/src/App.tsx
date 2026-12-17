import { useReducer, useState, useEffect } from 'react';
import Scoresheet from './Scoresheet.tsx';
import { pinsLeft, type Roll } from '../../src/scoresheet/scoresheet.ts';
import {currentPlayer, gameReducer, winners, randomRoll, simulate} from "../../src/scoresheet/game.ts";
import './App.css';

const pinButtons: Array<Roll> = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function App(){
  const [game, dispatch] = useReducer(gameReducer, {players: []});
  const [namesInput, setNamesInput] = useState('Ana, Tudor');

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

// export default function App() {
//   const [rolls, setRolls] = useState<Array<Roll>>([]);
//   const left = useMemo(()=>pinsLeft(rolls), [rolls]);

//   return (
//     <main>
//       <h1>Bowling</h1>
//       <Scoresheet lane={1} name="The cat" rolls={rolls} />

//       <div className="buttons">
//         {pinButtons.map((pins) => (
//           <button
//             key={pins}
//             disabled={left === null || pins > left}
//             onClick={() => setRolls([...rolls, pins])}
//           >
//             {pins}
//           </button>
//         ))}
//       </div>

//       <button disabled={rolls.length === 0} onClick={() => setRolls(rolls.slice(0, -1))}>
//         Undo
//       </button>
//       <button onClick={() => setRolls([])}>New game</button>

//       {left === null && <p>Game over</p>}
//     </main>
//   );
// }