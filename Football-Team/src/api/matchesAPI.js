const API_URL = "http://localhost:3000/matches";

export async function getMatches() {
  const res = await fetch(API_URL);

  if (!res.ok) {
    throw new Error("Errore API");
  }
  return res.json();
}

export async function getMatch(id) {
  const res = await fetch(`${API_URL}/${id}`);

  if (!res.ok) {
    throw new Error("Errore API");
  }
  return res.json();
}

export async function createMatch(match) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json" 
    },
    body: JSON.stringify(match),
  });

  if (!res.ok) {
    throw new Error("Errore API - createMatch ");
  }
  return res.json();
} 

export async function updateMatch(id, match) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { 
      "Content-Type": "application/json" 
    },
    body: JSON.stringify(match),
  });

  if (!res.ok) {
    throw new Error("Errore API - updateMatch ");
  }       
  return res.json();
}

export async function deleteMatch(id) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  }); 

  if (!res.ok) {
    throw new Error("Errore API - deleteMatch ");
  }
}
