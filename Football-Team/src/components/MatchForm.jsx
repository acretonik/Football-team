
import { useState } from "react";

export default function MatchForm({ initialData, onSubmit }) {
  const [form, setForm] = useState(initialData);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="date" type="date" value={form.date} onChange={handleChange} />
      <input name="homeTeam" value={form.homeTeam} onChange={handleChange} />
      <input name="awayTeam" value={form.awayTeam} onChange={handleChange} />
      <input name="homeGoals" type="number" value={form.homeGoals} onChange={handleChange} />
      <input name="awayGoals" type="number" value={form.awayGoals} onChange={handleChange} />
      <textarea name="notes" value={form.notes} onChange={handleChange} />
      <button>Salva</button>
    </form>
  );
}
