import { useState, useEffect } from 'react';
import { Container, Table, Badge, Button } from 'react-bootstrap';
import API from '../API/Api.js';
import './StatisticsPage.css';
import { difficultyLabel, difficultyColor } from '../difficulties.js';

const DIFFICULTY_ORDER = { easy: 0, medium: 1, hard: 2 };

const FILTERS = [
  { key: 'all', label: 'Tutte', color: 'light' },
  { key: 'easy', label: 'Facile', color: 'success' },
  { key: 'medium', label: 'Intermedio', color: 'warning' },
  { key: 'hard', label: 'Difficile', color: 'danger' },
];


function StatisticsPage() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState('winPercentage');
  const [sortDirection, setSortDirection] = useState('desc');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await API.getAllStatistics();
        setStats(data);
      } catch {
        // nessuna statistica disponibile
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);


  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getSortValue = (s, field) => {
    if (field === 'difficulty') return DIFFICULTY_ORDER[s.difficulty] ?? 99;
    if (field === 'username') return s.username.toLowerCase();
    return s[field];
  };

  const filteredStats = filter === 'all' ? stats : stats.filter(s => s.difficulty === filter);

  const sortedStats = [...filteredStats].sort((a, b) => {
    if (!sortField) return 0;
    const valA = getSortValue(a, sortField);
    const valB = getSortValue(b, sortField);

    if (valA < valB) return sortDirection === 'desc' ? 1 : -1;
    if (valA > valB) return sortDirection === 'desc' ? -1 : 1;
    return 0;
  });

  const SortableHeader = ({ field, label }) => (
    <th onClick={() => handleSort(field)} className="sortable-header">
      {label}{' '}
      <span className="sort-arrow">
        {sortField === field ? (sortDirection === 'desc' ? <i className="bi bi-caret-down"></i> : <i className="bi bi-caret-up"></i>) : ''}
      </span>
    </th>
  );

  return (
    <Container className="mt-3">
      <h2 className="text-white">
        <i className="bi bi-bar-chart-fill me-2" />
        Statistiche
      </h2>

      <div className="d-flex gap-2 mb-3 flex-wrap">
        {FILTERS.map(f => (
          <Button
            key={f.key}
            variant={filter === f.key ? f.color : `outline-${f.color}`}
            size="sm"
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <p className="text-white">Caricamento...</p>
      ) : sortedStats.length === 0 ? (
        <p className="text-white">Nessuna statistica disponibile per questo filtro.</p>
      ) : (
        <Table striped bordered hover>
          <thead className="table-dark">
            <tr>
              <SortableHeader field="username" label="Giocatore" />
              <SortableHeader field="difficulty" label="Difficoltà" />
              <SortableHeader field="total" label="Giocate" />
              <SortableHeader field="won" label="Vinte" />
              <SortableHeader field="lost" label="Perse" />
              <SortableHeader field="winPercentage" label="% Vittorie" />
            </tr>
          </thead>
          <tbody>
            {sortedStats.map((s) => (
              <tr key={`${s.username}-${s.difficulty}`}>
                <td>{s.username}</td>
                <td><Badge bg={difficultyColor[s.difficulty] || 'info'}>{difficultyLabel[s.difficulty] || s.difficulty}</Badge></td>
                <td>{s.total}</td>
                <td className="text-success">{s.won}</td>
                <td className="text-danger">{s.lost}</td>
                <td><strong>{s.winPercentage}%</strong></td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}

export default StatisticsPage;