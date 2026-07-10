// Stress test: crea N partite per ogni difficoltà chiamando l'API reale
// e conta quante volte fallisce il piazzamento delle navi.
//
// USO:
//   1. Assicurati che il server sia in esecuzione in un altro terminale (nodemon index.js)
//   2. In questo file: node stress-test.js

const SERVER_URL = 'http://localhost:3001';
const N_PER_DIFFICULTY = 5000;
const DIFFICULTIES = ['easy', 'medium', 'hard'];

const createGame = async (difficulty) => {
  const response = await fetch(`${SERVER_URL}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ difficulty }),
  });
  return response;
};

const runTest = async () => {
  const results = {};

  for (const difficulty of DIFFICULTIES) {
    let success = 0;
    let failed = 0;
    const failedStatuses = [];

    console.log(`\nCreo ${N_PER_DIFFICULTY} partite "${difficulty}"...`);

    for (let i = 0; i < N_PER_DIFFICULTY; i++) {
      try {
        const response = await createGame(difficulty);
        if (response.ok) {
          success++;
        } else {
          failed++;
          failedStatuses.push(response.status);
        }
      } catch (err) {
  failed++;
  const code = err.cause?.code || err.code || 'network-error';
  failedStatuses.push(code);
  console.log(`  [${i}] FAIL: ${code}`);
}

      if ((i + 1) % 20 === 0) {
        process.stdout.write(`  ${i + 1}/${N_PER_DIFFICULTY}\r`);
      }
    }

    results[difficulty] = { success, failed, failedStatuses };
    console.log(`  Completato: ${success} ok, ${failed} falliti.`);
  }

  console.log('\n===== RISULTATI =====');
  for (const difficulty of DIFFICULTIES) {
    const r = results[difficulty];
    const rate = ((r.failed / N_PER_DIFFICULTY) * 100).toFixed(1);
    console.log(`${difficulty.padEnd(8)} -> ${r.success}/${N_PER_DIFFICULTY} ok (${rate}% falliti)`);
    if (r.failed > 0) {
      console.log(`  status codes falliti: ${r.failedStatuses.join(', ')}`);
    }
  }
};

runTest().catch(err => {
  console.error('Errore nello script di test:', err);
});