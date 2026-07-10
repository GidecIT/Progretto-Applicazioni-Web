const SERVER_URL = "http://localhost:3001"; //indirizzo backend

// POST /api/sessions
const login = async (credentials) => {
  const response = await fetch(SERVER_URL + "/api/sessions", { //fa la richiesta HTTP
    method: "POST",
    headers: { "Content-Type": "application/json" },//il corpo è JSON
    credentials: "include",
    body: JSON.stringify(credentials),//converte ogetto JS in JSON testuale
  });
  if (response.ok) {//tra 200 e 299
    const user = await response.json();
    return user;
  } else {
    const errDetails = response.headers.get("WWW-Authenticate");
    throw errDetails;
  }
};

// GET /api/sessions/current
const getCurrentUser = async () => {
  const response = await fetch(SERVER_URL + "/api/sessions/current", {//GET quindi senza corpo
    credentials: "include",
  });
  const user = await response.json();//legge il json
  if (response.ok) {
    return user;
  } else {
    throw user.error;
  }
};

// DELETE /api/sessions/current
const logout = async () => {
  const response = await fetch(SERVER_URL + "/api/sessions/current", {
    method: "DELETE",
    credentials: "include",
  });
  if (response.ok) return null;
};

// POST /api/games
const createGame = async (difficulty) => {//difficulty sarebbe difficuly: difficulty
  const response = await fetch(SERVER_URL + "/api/games", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ difficulty }),
  });
  if (response.ok) {
    return await response.json();//se ok restituisce il corpo
  } else {//altrimenti legge l'errore e lancia solo l'errore testuale
    const err = await response.json();
    throw err.error;
  }
};

// GET /api/games/:id
const getGame = async (id) => {
  const response = await fetch(`${SERVER_URL}/api/games/${id}`, {
    credentials: "include",
  });
  if (response.ok) {
    return await response.json();
  } else {
    const err = await response.json();
    throw err.error;
  }
};

// POST /api/games/:id/shots
const fireShot = async (id, row, col) => {//shorthand per { row: row, col: col }
  const response = await fetch(`${SERVER_URL}/api/games/${id}/shots`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ row, col }),
  });
  if (response.ok) {
    return await response.json();
  } else {
    const err = await response.json();
    throw err.error;
  }
};

// GET /api/games/:id/result
const getGameResult = async (id) => {
  const response = await fetch(`${SERVER_URL}/api/games/${id}/result`, {
    credentials: "include",
  });
  if (response.ok) {
    return await response.json();
  } else {
    const err = await response.json();
    throw err.error;
  }
};


// POST /api/tournaments
const createTournament = async (difficulty) => {
  const response = await fetch(SERVER_URL + "/api/tournaments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ difficulty }),
  });
  if (response.ok) {
    return await response.json();
  } else {
    const err = await response.json();
    throw err.error;
  }
};

// POST /api/tournaments/:code/games
const joinTournament = async (code) => {
  const response = await fetch(`${SERVER_URL}/api/tournaments/${code}/games`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({}),//oggetto vuoto trasformato in JSON
  });
  if (response.ok) {
    return await response.json();
  } else {
    const err = await response.json();
    throw err.error;
  }
};

// GET /api/statistics
const getAllStatistics = async () => {
  const response = await fetch(SERVER_URL + "/api/statistics", {
    credentials: "include",
  });
  if (response.ok) {
    return await response.json();
  } else {
    const err = await response.json();
    throw err.error;
  }
};

//esportazione in shorthand per creare un oggetto con proprietà con stesso nome di variabili: login:login ...
const API = {
  login,
  getCurrentUser,
  logout,
  createGame,
  getGame,
  fireShot,
  getGameResult,
  createTournament,
  joinTournament,
  getAllStatistics,
};

export default API;
