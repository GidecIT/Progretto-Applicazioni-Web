import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router';

function NotFound() {
  return (
    <Container className="mt-5 text-center">
      <h1>404</h1>
      <p>Pagina non trovata.</p>
      <Button as={Link} to="/" variant="primary">Torna alla Home</Button>
    </Container>
  );
}

export default NotFound;