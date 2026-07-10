import ship2 from '../assets/ships/ship-2.svg';
import ship3 from '../assets/ships/ship-3.svg';
import ship4 from '../assets/ships/ship-4.svg';
import ship5 from '../assets/ships/ship-5.svg';
import './ShipImage.css';

const SHIP_IMAGES = {
  2: { src: ship2, widthPct: 1, heightPct: 1 },
  3: { src: ship3, widthPct: 1, heightPct: 1 },
  4: { src: ship4, widthPct: 1, heightPct: 1 },
  5: { src: ship5, widthPct: 1, heightPct: 1 },
};

function ShipImage({ ship, cellSize }) {
  const { size, orientation, start_row, start_col } = ship;
  const config = SHIP_IMAGES[size];
  if (!config) return null;

  const { src, widthPct, heightPct } = config;

  const isVertical = orientation === 'V';
  const boxWidth = isVertical ? cellSize : cellSize * size;
  const boxHeight = isVertical ? cellSize * size : cellSize;

  const naturalWidth = cellSize * size;
  const naturalHeight = cellSize;

  const imgWidth = naturalWidth * widthPct;
  const imgHeight = naturalHeight * heightPct;

  const transform = `translate(-50%, -50%) ${isVertical ? 'rotate(90deg)' : ''}`;

  return (
    <div
      className="ship-image-box"
      style={{
        '--ship-top': `${start_row * cellSize}px`,
        '--ship-left': `${start_col * cellSize}px`,
        '--ship-box-width': `${boxWidth}px`,
        '--ship-box-height': `${boxHeight}px`,
      }}
    >
      <img
        src={src}
        alt={`Nave da ${size}`}
        className="ship-image-img"
        style={{
          '--ship-img-width': `${imgWidth}px`,
          '--ship-img-height': `${imgHeight}px`,
          '--ship-transform': transform,
        }}
      />
    </div>
  );
}

export default ShipImage;