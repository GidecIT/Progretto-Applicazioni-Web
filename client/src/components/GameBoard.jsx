import { useState, useEffect, useRef } from 'react';
import ShipImage from './ShipImage.jsx';
import SmokeEffect from './SmokeEffect.jsx';
import SplashEffect from './SplashEffect.jsx';
import ExplosionEffect from './ExplosionEffect.jsx';
import ShipExplosionEffect from './ShipExplosionEffect.jsx';
import './GameBoard.css';

const getShipCells = (ship) => {
  const cells = [];
  for (let i = 0; i < ship.size; i++) {
    const r = ship.orientation === 'V' ? ship.start_row + i : ship.start_row;
    const c = ship.orientation === 'H' ? ship.start_col + i : ship.start_col;
    cells.push({ row: r, col: c });
  }
  return cells;
};

function GameBoard({ gridSize, shots, ships, onCellClick, disabled }) {
  const [explodingShipIds, setExplodingShipIds] = useState([]);
  const prevShipsRef = useRef([]);
  
  // Riferimento al tabellone e stato per la dimensione dinamica della cella
  const boardRef = useRef(null);
  const [cellSize, setCellSize] = useState(60); // Parte da 60px che è la tua misura originale

  // Questo effetto misura la larghezza REALE del tabellone nel browser
  useEffect(() => {
    if (!boardRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const boardWidth = entry.contentRect.width;
        if (boardWidth > 0 && gridSize > 0) {
          // Calcola la dimensione esatta della cella in base a quanto spazio ha il tabellone
          setCellSize(boardWidth / gridSize);
        }
      }
    });

    resizeObserver.observe(boardRef.current);

    return () => resizeObserver.disconnect();
  }, [gridSize]);

  useEffect(() => {
    const prevShips = prevShipsRef.current;
    const newlySunk = ships.filter(ship => {
      const wasNotSunk = !prevShips.some(p => p.id === ship.id && p.sunk);
      return ship.sunk && wasNotSunk;
    });

    if (newlySunk.length > 0) {
      setExplodingShipIds(current => [...current, ...newlySunk.map(s => s.id)]);
    }

    prevShipsRef.current = ships;
  }, [ships]);

  const handleExplosionComplete = (shipId) => {
    setExplodingShipIds(current => current.filter(id => id !== shipId));
  };

  // mappa dei colpi costruita una sola volta per render
  const shotsMap = new Map(shots.map(s => [`${s.row},${s.col}`, s]));

  const getCellColor = (shot) => {
    if (!shot) return '#fff';
    if (shot.result === 'acqua') return '#aed6f1';
    if (shot.result === 'colpito') return '#f39c12';
    if (shot.result === 'affondato') return '#e74c3c';
    return '#fff';
  };

  const lastShot = shots.length > 0 ? shots[shots.length - 1] : null;

  const explodingCells = ships
    .filter(s => explodingShipIds.includes(s.id))
    .flatMap(s => getShipCells(s).map(cell => ({ ...cell, shipId: s.id })));

  return (
    <div 
      ref={boardRef} 
      className="game-board"
      style={{ 
        width: '100%', 
        maxWidth: `${gridSize * 60}px`, // IMPEDISCE alle celle di diventare giganti (max 60px l'una)
        aspectRatio: '1 / 1',          // Mantiene il tabellone perfettamente quadrato
        margin: '0 auto'               // Lo centra nella colonna di Bootstrap
      }}
    >
      {Array(gridSize).fill(null).map((_, row) => (
        <div key={row} className="game-board-row">
          {Array(gridSize).fill(null).map((_, col) => {
            const shot = shotsMap.get(`${row},${col}`);

            const isSmoke = shot && shot.result === 'colpito';
            const isFire = shot && shot.result === 'affondato';
            const isLastSplash =
              lastShot && lastShot.row === row && lastShot.col === col && lastShot.result === 'acqua';
            const explodingCell = explodingCells.find(c => c.row === row && c.col === col);

            return (
              <div
                key={col}
                onClick={() => !disabled && onCellClick(row, col)}
                className={`game-board-cell ${disabled ? 'disabled' : ''}`}
                style={{ 
                  '--cell-size': `${cellSize}px`, 
                  '--cell-color': getCellColor(shot) 
                }}
              >
                {isSmoke && <SmokeEffect key={shot.id} scale={1.8} offsetY={-25} />}
                {isFire && <ExplosionEffect key={shot.id} loop={true} />}
                {isLastSplash && <SplashEffect key={lastShot.id} />}
                {explodingCell && (
                  <ShipExplosionEffect
                    key={`ship-explosion-${explodingCell.shipId}-${row}-${col}`}
                    scale={2.2}
                    onComplete={() => handleExplosionComplete(explodingCell.shipId)}
                  />
                )}
              </div>
            );
          })}
        </div>
      ))}

      {ships
        .filter(s => s.start_row !== undefined)
        .map(s => (
          <ShipImage key={s.id} ship={s} cellSize={cellSize} />
        ))}
    </div>
  );
}

export default GameBoard;