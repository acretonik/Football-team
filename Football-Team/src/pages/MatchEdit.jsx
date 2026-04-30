import {useEffect, useState} from "react";
import { useNavigate, useParams } from "react-router-dom";
import MatchForm from "../components/MatchForm";
import {getMatch, updateMatch} from "../api/matchesAPI";

export default function MatchEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);


  // GET singolo match
  useEffect(() => {
    getMatch(id)
      .then((data) => {
        setMatch(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Errore caricamento partita: ", error);
        setLoading(false);
      });
  },   [id]);

  // Update
  async function handleSave(matchData) {
    try {
      await updateMatch(id, matchData);
      navigate("/");
    } catch (error) {
      console.error("Errore salvataggio: ", error);
    }
  }

  if (loading) {
    return <div>Caricamento...</div>;
  }

  return (
    <div>
      <h1>Modifica partita</h1>
      <p>ID partita: {id}</p>
      <MatchForm initialData={match} onSubmit={handleSave} />   
    </div>
  );
}
