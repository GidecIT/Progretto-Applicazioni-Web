/* 
Parametri di difficoltà:
  1) celleOccupateDaNavi/celleTotali:
  2) siluriDisponibili/celleTotali: 
  
 FACILE: 
dimensione media = (4+5)/2 = 4.5
celle occupate = 4 navi × 4.5 = 18
celle totali = 8×8 = 64

celleOccupateDaNavi/celleTotali = 18/64 = 28.1%
siluriDisponibili/celleTotali   = 20/64 = 31.3%

INTERMEDIO: 
dimensione media = (3+5)/2 = 4
celle occupate = 6 navi × 4 = 24
celle totali = 10×10 = 100

celleOccupateDaNavi/celleTotali = 24/100 = 24.0%
siluriDisponibili/celleTotali   = 24/100 = 24.0%

DIFFICILE: 
dimensione media = (2+4)/2 = 3
celle occupate = 12 navi × 3 = 36
celle totali = 13×13 = 169

celleOccupateDaNavi/celleTotali = 36/169 = 21.3%
siluriDisponibili/celleTotali   = 38/169 = 22.5%
*/

// dimensione minima/massima delle navi variabile per difficoltà 
export const DIFFICULTY_CONFIG = {
  easy:   { gridSize: 8,  numShips: 4,  minShipSize: 4, maxShipSize: 5, torpedoes: 20 },
  medium: { gridSize: 10, numShips: 6,  minShipSize: 3, maxShipSize: 5, torpedoes: 24 },
  hard:   { gridSize: 13, numShips: 12, minShipSize: 2, maxShipSize: 4, torpedoes: 38 },
};

/* crea un array con le dimensioni delle navi da piazzare, lungo numShips elementi.
   genera un numero tra minShipSize e maxShipSize (entrambi inclusi, variabili per difficoltà):
   Math.random() * (max - min + 1) + min è il metodo standard per ottenere un intero casuale in un range [min, max] incluso */
export const generateShipSizes = (difficulty) => {
  const config = DIFFICULTY_CONFIG[difficulty];
  return Array(config.numShips).fill(null).map(() =>
    Math.floor(Math.random() * (config.maxShipSize - config.minShipSize + 1)) + config.minShipSize
  );
};
/*Funzione per piazzare le navi sulla griglia in modo casuale:
  ordiniamo le navi mettendo prima quelle più grandi in modo che sia più facile trovare spazio per loro
   */
export const placeShips = (gridSize, shipSizes, maxOuterAttempts = 100) => {
  const sortedSizes = [...shipSizes].sort((a, b) => b - a);
  
//se una nave non trova posto, ricomincia tutto da capo con una griglia vuota e un nuovo tentativo casuale, fino a 100 volte
  for (let outerAttempt = 0; outerAttempt < maxOuterAttempts; outerAttempt++) {
    const grid = Array(gridSize)
      .fill(null)
      .map(() => Array(gridSize).fill(0));
    const ships = [];
    let success = true;

    for (const size of sortedSizes) { //scorre dimensioni delle navi dalla più grande
      let placed = false;
      let attempts = 0;

      while (!placed && attempts < 100) {//tentativi interni per piazzare una nave, se non trova posto dopo 100 tentativ, il controllo passerà all'esterno
        attempts++;
        const orientation = Math.random() < 0.5 ? "H" : "V"; //sceglie a caso verticale o orizzontale 50%
        const maxRow = orientation === "H" ? gridSize : gridSize - size;
        const maxCol = orientation === "H" ? gridSize - size : gridSize;
        if (maxRow <= 0 || maxCol <= 0) continue; //se nave più lunga della griglia salta 
        //calcola quante celle sono valide: se orizzontale la colnna deve lasciare spazio per tutta la sua lunghezza gridSize - size mentre la riga qualunque, per verticale il contrario
        const row = Math.floor(Math.random() * maxRow);//math.random numero tra 0 e 1(escluso) nel range corretto
        const col = Math.floor(Math.random() * maxCol);//sceglie dove all'interno delle celle valide

        //se posizione valida la timbriamo tramite markGrid e salviamo in ships e placed true che fa uscire dal while
        if (canPlace(grid, row, col, size, orientation, gridSize)) {
          markGrid(grid, row, col, size, orientation);
          ships.push({ size, orientation, start_row: row, start_col: col });
          placed = true;
        }

      }

      if (!placed) { //se dopo 100 giri non trova posto fallisce
        success = false;
        break; // riparte da capo con una nuova griglia vuota
      }
    }

    if (success) return ships; //se tutte le navi sono state piazzare restituisce array
  }

  throw new Error("Impossibile piazzare le navi");
};


//calcola un rettangolo più un borod di 1 intorno ad una nave
const canPlace = (grid, row, col, size, orientation, gridSize) => {
  const rowStart = Math.max(0, row - 1);
  const colStart = Math.max(0, col - 1);
  const rowEnd =
    orientation === "V"
      ? Math.min(gridSize - 1, row + size)
      : Math.min(gridSize - 1, row + 1);
  const colEnd =
    orientation === "H"
      ? Math.min(gridSize - 1, col + size)
      : Math.min(gridSize - 1, col + 1);

  for (let r = rowStart; r <= rowEnd; r++) {
    for (let c = colStart; c <= colEnd; c++) {
      if (grid[r][c] !== 0) return false;
    }
  }
  return true;
};

//scrive 1 per ogni cella occupata
const markGrid = (grid, row, col, size, orientation) => {
  for (let i = 0; i < size; i++) {
    const r = orientation === "V" ? row + i : row;
    const c = orientation === "H" ? col + i : col;
    grid[r][c] = 1;
  }
};

/*data una nave e tutti i colpi sparati, conta quante celle di quella nave sono state colpite:
  il ciclo scorre ogni cella della nave, se verticale aumenta riga, se orizzontale colonna, poi se 
  esiste un colpo in quelle coordinate incrementa il contatore, tornando quante celle sono state colpite.
  Utile per capire se una nave è affondata e se è vinta la partita, non torna la posizione per evitare cheat*/
export const calculateCellsHit = (ship, shots) => {
  let cells_hit = 0;
  for (let i = 0; i < ship.size; i++) {
    const r = ship.orientation === "V" ? ship.start_row + i : ship.start_row;
    const c = ship.orientation === "H" ? ship.start_col + i : ship.start_col;
    if (shots.some((s) => s.row === r && s.col === c)) cells_hit++;
  }
  return cells_hit;
};



//data una nave e un punto, controlla se è stata colpita/acqua o affondata
export const evaluateShot = (ships, row, col) => {
  const ship = ships.find((s) => {
    for (let i = 0; i < s.size; i++) {
      const r = s.orientation === "V" ? s.start_row + i : s.start_row;
      const c = s.orientation === "H" ? s.start_col + i : s.start_col;
      if (r === row && c === col) return true;
    }
    return false;
  });

  if (!ship) return "acqua";

  const isShipSunk = ship.cells_hit + 1 === ship.size; //in questo caso affondata
  return isShipSunk ? "affondato" : "colpito";
};

//controlla se tutte le navi sono state affondate
export const allShipsSunk = (ships) => {
  return ships.every((s) => s.cells_hit === s.size);
};

// calcolare i siluri rimanenti
export const getTorpedoesRemaining = (difficulty, shots) => {
  const config = DIFFICULTY_CONFIG[difficulty];
  const shotsInWater = shots.filter((s) => s.result === "acqua").length;
  return config.torpedoes - shotsInWater;
};

//genera il codice del torneo
export const generateTournamentCode = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};
