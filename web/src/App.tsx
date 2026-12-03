import { useState } from 'react';
import Scoresheet from './Scoresheet.tsx';
import { pinsLeft } from '../../src/scoresheet/scoresheet.ts';
import './App.css';

const pinButtons = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function App() {
  const [rolls, setRolls] = useState<number[]>([]);   // the ONLY state
  const left = pinsLeft(rolls);                        // calculated, not stored

  return (
    <main>
      <h1>Bowling</h1>
      <Scoresheet lane={1} name="The cat" rolls={rolls} />

      <div className="buttons">
        {pinButtons.map((pins) => (
          <button
            key={pins}
            disabled={left === null || pins > left}
            onClick={() => setRolls([...rolls, pins])}
          >
            {pins}
          </button>
        ))}
      </div>

      <button disabled={rolls.length === 0} onClick={() => setRolls(rolls.slice(0, -1))}>
        Undo
      </button>
      <button onClick={() => setRolls([])}>New game</button>

      {left === null && <p>Game over</p>}
    </main>
  );
}