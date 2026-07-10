import { Link } from 'react-router';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import logo from '../assets/logo.png';
import './NavHeader.css';

function NavHeader({ loggedIn, user, handleLogout }) {
  return (
    <Navbar variant="dark" expand="lg" className="nav-header">
      <Container fluid className="px-3 nav-header-container">
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center h-100 py-2">
          <img src={logo} alt="Battaglia Navale" className="nav-header-logo" />
        </Navbar.Brand>
        <Nav className="ms-auto align-items-center">
          <Nav.Link as={Link} to="/statistics">Statistiche</Nav.Link>
          {loggedIn ? (
            <>
              <Navbar.Text className="me-3 text-light">
                {user.name} {user.surname}
              </Navbar.Text>
              <Button variant="outline-light" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <Nav.Link as={Link} to="/login">Login</Nav.Link>
          )}
        </Nav>
      </Container>
    </Navbar>
  );
}

export default NavHeader;