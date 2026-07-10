import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import API from '../API/Api.js';
import './DifficultySelector.css';
import { DIFFICULTIES } from '../difficulties.js';



const REDIRECT_SECONDS = 3;

function TournamentPage() {
  const [difficulty, setDifficulty] = useState('easy');
  const [code, setCode] = useState('');
  const [tournamentCode, setTournamentCode] = useState('');
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCreate = async () => {
    try {
      setError('');
      const result = await API.createTournament(difficulty);
      setTournamentCode(result.code);

      let remaining = REDIRECT_SECONDS;
      setCountdown(remaining);
      const intervalId = setInterval(() => {
        remaining -= 1;
        setCountdown(remaining);
        if (remaining <= 0) clearInterval(intervalId);
      }, 1000);

      setTimeout(() => navigate(`/game/${result.gameId}`), REDIRECT_SECONDS * 1000);
    } catch (err) {
      setError(err || 'Errore nella creazione del torneo');
    }
  };

  const handleJoin = async () => {
    try {
      setError('');
      if (!code.trim()) { setError('Inserisci un codice torneo.'); return; }
      const result = await API.joinTournament(code.trim().toUpperCase());
      navigate(`/game/${result.gameId}`);
    } catch (err) {
      setError(err || 'Torneo non trovato o errore.');
    }
  };

  return (
    <Container className="mt-5 d-flex flex-column align-items-center">
      <h2 className="mb-4 text-white">
        <i className="bi bi-trophy-fill me-2" />
        Modalità Torneo
      </h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {tournamentCode && (
        <Alert variant="success">
          Torneo creato! Codice: <strong>{tournamentCode}</strong>
          <br />Verrai reindirizzato tra {countdown} second{countdown === 1 ? 'o' : 'i'}...
        </Alert>
      )}

      <Row className="g-4 justify-content-center w-100">
        <Col md={5}>
          <Card>
            <Card.Body>
              <Card.Title>Crea un nuovo torneo</Card.Title>

              <div className="d-flex gap-2 justify-content-center mb-3 flex-wrap">
                {DIFFICULTIES.map(d => {
                  const selected = difficulty === d.key;
                  return (
                    <div
                      key={d.key}
                      onClick={() => setDifficulty(d.key)}
                      className={`p-2 rounded text-center border difficulty-card difficulty-card--compact ${selected ? `border-${d.color} border-3 shadow` : 'border-secondary-subtle'}`}
                      style={{
                        '--card-scale': selected ? 1.05 : 1,
                        '--card-bg': selected ? `var(--bs-${d.color}-bg-subtle)` : 'white',
                      }}
                    >
                      <div>
                        <i className={`bi ${d.icon} difficulty-icon ${selected ? `text-${d.color}` : 'text-secondary'}`} />
                      </div>
                      <div>
                        <small className={selected ? `text-${d.color} fw-bold` : ''}>
                          {d.label}
                        </small>
                      </div>

                      <div>
                        <small className="text-muted d-block mt-1">
                          {d.desc}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Button variant="success" className="w-100" onClick={handleCreate}>
                Crea Torneo
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={5}>
          <Card>
            <Card.Body>
              <Card.Title>Unisciti a un torneo esistente</Card.Title>
              <Form.Group className="mb-3">
                <Form.Label>Codice torneo</Form.Label>
                <Form.Control
                  type="text"
                  value={code}
                  onChange={e => setCode(e.target.value.toUpperCase())}
                  placeholder="Es. ABC123"
                  maxLength={6}
                />
              </Form.Group>
              <Button variant="primary" className="w-100" onClick={handleJoin}>
                Unisciti
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default TournamentPage;