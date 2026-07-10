import { DIFFICULTIES } from '../difficulties.js';

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Container, Button, Row, Col, Card } from 'react-bootstrap';
import API from '../API/Api.js';
import './DifficultySelector.css';



function HomePage() {
  const [difficulty, setDifficulty] = useState('easy');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCasual = async () => {
    try {
      const game = await API.createGame(difficulty);
      navigate(`/game/${game.id}`);
    } catch (err) {
      setError(err || 'Errore nella creazione della partita');
    }
  };

  return (
    <Container className="mt-5">
      {error && <div className="alert alert-danger">{error}</div>}
      <Row className="justify-content-center g-4">
        <Col md={6}>
          <Card>
            <Card.Body>
              <Card.Title>Modalità Casual</Card.Title>
              <Card.Text>
                Gioca una partita senza registrarti. I risultati non vengono salvati.
              </Card.Text>

              <div className="d-flex gap-3 justify-content-center mb-4 flex-wrap">
                {DIFFICULTIES.map(d => {
                  const selected = difficulty === d.key;
                  return (
                    <div
                      key={d.key}
                      onClick={() => setDifficulty(d.key)}
                      className={`p-3 rounded text-center border difficulty-card difficulty-card--large ${selected ? `border-${d.color} border-3 shadow` : 'border-secondary-subtle'}`}
                      style={{
                        '--card-scale': selected ? 1.05 : 1,
                        '--card-bg': selected ? `var(--bs-${d.color}-bg-subtle)` : 'white',
                      }}
                    >
                      <div>
                        <i className={`bi ${d.icon} difficulty-icon ${selected ? `text-${d.color}` : 'text-secondary'}`} />
                      </div>
                      <div>
                        <strong className={selected ? `text-${d.color}` : ''}>{d.label}</strong>
                      </div>
                      <p className="small text-muted mb-0">{d.desc}</p>
                    </div>
                  );
                })}
              </div>

              <Button variant="primary" className="w-100" onClick={handleCasual}>
                Gioca
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default HomePage;