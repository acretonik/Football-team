import {useNavigate} from "react-router-dom";
import MatchForm from "../components/MatchCard";

export default function MatchNew() {
  const navigate = useNavigate();

  const initialData = {
      date: "",
      homeTeam: "",
      awayTeam: "",
      homeGoals: 0,
      awayGoals: 0,
      notes: ""
  }
  
  async function handleSave(matchData) {
    try {      await createMatch(matchData);
      navigate("/");
    } catch (error) {
      console.error("Errore salvataggio: ",error);
    }
  }

  return (
    <div>
     
  <h1>Nuova partita</h1>
      <MatchForm initialData={initialData} onSubmit={handleSave} />  
    </div>
  );
}
