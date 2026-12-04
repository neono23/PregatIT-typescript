import { sheet, maxScore, type Roll } from '../../src/scoresheet/scoresheet.ts';

type ScoresheetProps = {
  lane: number;
  name: string;
  rolls: Array<Roll>;
};

export default function Scoresheet({ lane, name, rolls }: ScoresheetProps) {
  const frames = sheet(rolls);

  return (
    <table className="scoresheet">
      <thead>
        <tr>
          <th>Lane</th>
          <th>Name</th>
          {frames.map((_, n) => <th key={n}>{n + 1}</th>)}
          <th>Max</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{lane}</td>
          <td>{name}</td>
          {frames.map((frame, n) => (
            <td key={n} className="frame">
              <div className="marks">
                {frame.marks.map((mark, m) => <span key={m}>{mark}</span>)}
              </div>
              <div className="total">{frame.total ?? ''}</div>
            </td>
          ))}
          <td>{maxScore(rolls)}</td>
        </tr>
      </tbody>
    </table>
  );
}