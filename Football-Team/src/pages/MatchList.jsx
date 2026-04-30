import { useEffect, useState } from "react";
import { getMatches } from "../api/matchesApi";

export default function MatchList() {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    getMatches()
      .then(setMatches)
      .catch(err => console.error("Errore API", err));
  }, []);

  return (
    <div className="container">
      <h1>Partite</h1>

      {matches.length === 0 && <p>Nessuna partita</p>}

      <ul>
        {matches.map(m => (
          <li key={m.id}>
            {m.homeTeam} {m.homeGoals} - {m.awayGoals} {m.awayTeam}
          </li>
        ))}
      </ul>
    </div>
  );
}
