import { Badge } from 'react-bootstrap';
import './ShipList.css';

function ShipList({ ships }) {
  return (
    <div>
      <h3 className="text-white">Navi ({ships.length})</h3>
      <ul className="list-unstyled">
        {ships.map((ship) => {
          const sunk = ship.cells_hit === ship.size;
          return (
            <li key={ship.id} className="mb-2">
              {sunk ? (
                <Badge bg="danger" className="ship-badge">
                  Nave da {ship.size} — Affondata
                </Badge>
              ) : (
                <Badge bg="secondary" className="ship-badge">
                  Nave da {ship.size}
                </Badge>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ShipList;