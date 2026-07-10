import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Container, Row, Col, Button, Alert, Badge, Modal } from 'react-bootstrap';
import API from '../API/Api.js';
import GameBoard from './GameBoard.jsx';
import ShipList from './ShipList.jsx';
import './GamePage.css';
import { difficultyLabel, difficultyColor } from '../difficulties.js';

function GamePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState({});
  const [loadingGame, setLoadingGame] = useState(true);
  const [ships, setShips] = useState([]);
  const [shots, setShots] = useState([]);
  const [torpedoes, setTorpedoes] = useState(0);
  const [status, setStatus] = useState('ongoing');
  const [error, setError] = useState('');
  const [showEndModal, setShowEndModal] = useState(false);
  const [popup, setPopup] = useState({ text: '', variant: '', id: null });
  const [showPopupVisible, setShowPopupVisible] = useState(false);
  const popupIdRef = useRef(null);
  const [firing, setFiring] = useState(false);

  useEffect(() => {
    const loadGame = async () => {
      try {
        const g = await API.getGame(id);
        setGame(g);
        setShips(g.ships);
        setShots(g.shots);
        setTorpedoes(g.torpedoesRemaining);
        setStatus(g.status);
        if (g.status !== 'ongoing') {
          const result = await API.getGameResult(id);
          setShips(result.ships);
          setShots(result.shots);
          setShowEndModal(true);
        }
      } catch (err) {
        setError(err || 'Non è stato possibile caricare questa partita.');
      } finally {
        setLoadingGame(false);
      }
    };
    loadGame();
  }, [id]);

  const showPopup = (text, variant) => {
    const popupId = Date.now();
    popupIdRef.current = popupId;
    setPopup({ text, variant, id: popupId });
    setShowPopupVisible(true);
    setTimeout(() => {
      if (popupIdRef.current === popupId) {
        setShowPopupVisible(false);
      }
    }, 2000);
  };

  const handleShot = async (row, col) => {
    if (firing) return;

    const alreadyShot = shots.some(s => s.row === row && s.col === col);
    if (alreadyShot) {
      showPopup('Cella già colpita', 'secondary');
      return;
    }

    setFiring(true);
    try {
      const result = await API.fireShot(id, row, col);
      setTorpedoes(result.torpedoesRemaining);
      setStatus(result.status);

      const resultVariants = {
        acqua: ['Acqua!', 'info'],
        colpito: ['Colpito!', 'warning'],
        affondato: ['Affondato!', 'danger'],
      };
      const [text, variant] = resultVariants[result.result] || ['', 'secondary'];
      showPopup(text, variant);

      if (result.status !== 'ongoing') {
        const finalResult = await API.getGameResult(id);
        setShips(finalResult.ships);
        setShots(finalResult.shots);
        setShowEndModal(true);
      } else {
        const updated = await API.getGame(id);
        setShips(updated.ships);
        setShots(updated.shots);
      }
    } catch (err) {
      showPopup(err || 'Errore nel lancio del siluro', 'secondary');
    } finally {
      setFiring(false);
    }
  };

  if (error) {
    return (
      <Container className="mt-5 d-flex justify-content-center">
        <div className="text-center p-5 rounded shadow-sm bg-white error-card">
          <i className="bi bi-shield-lock-fill text-danger icon-xl" />
          <h4 className="mt-3">Accesso non disponibile</h4>
          <p className="text-muted">{error}</p>
          <Button variant="primary" onClick={() => navigate('/')}>
            Torna alla Home
          </Button>
        </div>
      </Container>
    );
  }

  if (loadingGame) return <Container className="mt-3"><p className="text-white">Caricamento...</p></Container>;

  const shipsRemaining = ships.filter(s => s.cells_hit !== s.size).length;

  return (
    <Container fluid className="mt-3">
      <Modal show={showEndModal} centered backdrop="static" keyboard={false}>
        <Modal.Body className="text-center py-5">
          <i
            className={`bi icon-xl ${status === 'won' ? 'bi-trophy-fill text-success' : 'bi-emoji-frown-fill text-danger'}`}
          />
          <h2 className={status === 'won' ? 'text-success' : 'text-danger'}>
            {status === 'won' ? 'Vittoria!' : 'Sconfitta'}
          </h2>
          <p className="text-muted">
            {status === 'won' ? 'Hai affondato tutte le navi!' : 'Siluri esauriti.'}
          </p>
          {status === 'lost' && (
            <p className="fw-bold">
              Navi affondate: {ships.length - shipsRemaining}/{ships.length}
            </p>
          )}
          <div className="d-flex justify-content-center gap-2 mt-3">
            <Button variant="outline-secondary" onClick={() => setShowEndModal(false)}>
              Guarda disposizione navi
            </Button>
            <Button variant="primary" onClick={() => navigate('/')}>
              Torna alla Home
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      <Row>
        <Col md={2} className="d-flex flex-column gap-3">
          <Badge bg={difficultyColor[game.difficulty]} className="stat-badge">
            Difficoltà: {difficultyLabel[game.difficulty]}
          </Badge>
          <Badge bg="secondary" className="stat-badge">
            Griglia: {game.gridSize}x{game.gridSize}
          </Badge>
          <Badge bg={torpedoes <= 3 ? 'danger' : 'primary'} className="stat-badge">
            Siluri: {torpedoes}
          </Badge>
          <Badge bg="dark" className="stat-badge">
            Navi rimanenti: {shipsRemaining}/{ships.length}
          </Badge>

          {game.tournamentCode && (
            <Badge bg="success" className="stat-badge">
              Codice torneo: {game.tournamentCode}
            </Badge>
          )}

          {status !== 'ongoing' && !showEndModal && (
            <Button
              variant="primary"
              onClick={() => setShowEndModal(true)}
              className="fw-bold result-button"
            >
              <i className="bi bi-eye-fill me-2" />
              Vedi risultato
            </Button>
          )}

          <div className="popup-container">
            {showPopupVisible && (
              <Alert
                key={popup.id}
                variant={popup.variant}
                className="mb-0 text-center fw-bold"
              >
                {popup.text}
              </Alert>
            )}
          </div>
        </Col>

        <Col md={8} className="d-flex justify-content-center board-column">
          <GameBoard
            gridSize={game.gridSize}
            shots={shots}
            ships={ships}
            onCellClick={handleShot}
            disabled={status !== 'ongoing' || firing}
          />
        </Col>

        <Col md={2}>
          <ShipList ships={ships} />
        </Col>
      </Row>
    </Container>
  );
}

export default GamePage;