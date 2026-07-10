import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router";
//route e routes definiscono la corrispondenza URL -> componente
//navigate è un componente che quando renderizzato renderizza automaticamente un altro URL 
//use navigate un Hook che da una funzione per reindirzzare programmaticamente (dentro una funzione JS) usato dopo il logout
import API from "./API/Api.js";
import DefaultLayout from "./components/DefaultLayout.jsx";
import HomePage from "./components/HomePage.jsx";
import GamePage from "./components/GamePage.jsx";
import TournamentPage from "./components/TournamentPage.jsx";
import StatisticsPage from "./components/StatisticsPage.jsx";
import NotFound from "./components/NotFound.jsx";
import { LoginForm } from './components/AuthComponents.jsx';

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState({});
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const userData = await API.getCurrentUser();
        setUser(userData);
        setLoggedIn(true);
      } catch {
        // nessuna sessione attiva
      }
    };
    checkSession();
  }, []);
  //array vuoto significa esegui solo una volta al primo montaggio del componente e non ogni render,

  const showMessage = (msg, type) => {
    const messageId = Date.now();//data con millisecondi e dopo 4 secondi prova ad eliminarlo
    setMessage({ msg, type, id: messageId });
    setTimeout(() => {
      setMessage(current => (current && current.id === messageId ? '' : current));
    }, 4000);
  };

  const handleLogin = async (credentials) => {
    const userData = await API.login(credentials);
    setUser(userData);
    setLoggedIn(true);
    showMessage(`Benvenuto, ${userData.name}!`, 'success');
  };

  const handleLogout = async () => {
    await API.logout();
    setLoggedIn(false);
    setUser({});
    showMessage('Arrivederci!', 'info');
    navigate('/');
  };

  return (
    <Routes>
      <Route element={
        <DefaultLayout
          loggedIn={loggedIn}
          user={user}
          message={message}
          setMessage={setMessage}
          handleLogout={handleLogout}
        />
      }>
        <Route path="/" element={loggedIn ? <Navigate replace to="/tournament" /> : <HomePage />} />
        <Route path="/login" element={loggedIn ? <Navigate replace to="/" /> : <LoginForm handleLogin={handleLogin} />} />
        <Route path="/game/:id" element={<GamePage />} />
        <Route path="/tournament" element={loggedIn ? <TournamentPage /> : <Navigate replace to="/login" />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;