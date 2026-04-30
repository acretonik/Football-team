
import { Link } from "react-router-dom";

export default function MatchCard({ match, onDelete }) {
  const isDraw = match.homeGoals === match.awayGoals;
  const homeWin = match.homeGoals > match.awayGoals;

  return (
    <div className="card">
      <div className="date">{match.date}</div>

      <div className="teams">
        <span>{match.homeTeam}</span>
        <span>{match.awayTeam}</span>
      </div>

      <div className="score">
        <span style={{ color: homeWin ? "#22c55e" : isDraw ? "#eab308" : "#ef4444" }}>
          {match.homeGoals}
        </span>
        {" - "}
        <span style={{ color: !homeWin && !isDraw ? "#22c55e" : isDraw ? "#eab308" : "#ef4444" }}>
          {match.awayGoals}
        </span>
      </div>

      <div>
        <Link to={`/edit/${match.id}`}>
          <button className="edit-btn">Modifica</button>
        </Link>

        <button
          className="delete-btn"
          onClick={() => onDelete(match.id)}
        >
          Elimina
        </button>
      </div>
    </div>
  );
}
