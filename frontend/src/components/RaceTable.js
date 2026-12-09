import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  TableSortLabel,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import { calculatePercentBack, formatTime } from '../utils/raceUtils';

const sortRacesList = (list, { key, direction }) => {
  return [...list].sort((a, b) => {
    if (a[key] < b[key]) {
      return direction === 'asc' ? -1 : 1;
    }
    if (a[key] > b[key]) {
      return direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
};

const RaceTable = () => {
  const [races, setRaces] = useState([]);
  const [filterText, setFilterText] = useState('');
  const [error, setError] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'RaceDate', direction: 'desc' });

  // Edit dialog state
  const [editingRace, setEditingRace] = useState(null);
  const [editRaceName, setEditRaceName] = useState('');
  const [editRaceDate, setEditRaceDate] = useState('');
  const [editRaceDistance, setEditRaceDistance] = useState('');
  const [editUserRaceTime, setEditUserRaceTime] = useState('');
  const [editFirstPlaceTime, setEditFirstPlaceTime] = useState('');
  const [editError, setEditError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchRaces = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/races', { headers: { Authorization: `Bearer ${token}` } });
      const sortedRaces = (response.data || []).sort((a, b) => new Date(b.RaceDate) - new Date(a.RaceDate));
      setRaces(sortedRaces);
    } catch (err) {
      setError('Failed to fetch races');
    }
  };

  useEffect(() => {
    fetchRaces();
  }, []);

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/races/delete/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setRaces(races.filter((race) => race.ID !== id));
    } catch (err) {
      setError('Failed to delete race');
    }
  };

  const handleOpenEdit = (race) => {
    setEditingRace(race);
    setEditRaceName(race.RaceName || '');
    setEditRaceDate(race.RaceDate || '');
    setEditRaceDistance(String(race.RaceDistance ?? ''));
    setEditUserRaceTime('');
    setEditFirstPlaceTime('');
    setEditError('');
  };

  const handleCloseEdit = () => {
    if (savingEdit) return;
    setEditingRace(null);
    setEditError('');
  };

  const recalculatedPercentBack = calculatePercentBack(editUserRaceTime, editFirstPlaceTime);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingRace) return;

    setEditError('');

    const trimmedName = editRaceName.trim();
    if (!trimmedName) {
      setEditError('Please enter a race name.');
      return;
    }

    const parsedDistance = Number.parseFloat(editRaceDistance);
    if (Number.isNaN(parsedDistance) || parsedDistance <= 0) {
      setEditError('Please enter a valid race distance greater than 0.');
      return;
    }

    const hasUserTime = editUserRaceTime.trim() !== '';
    const hasFirstPlaceTime = editFirstPlaceTime.trim() !== '';
    let nextPercentBack = Number(editingRace.PercentBack);

    if (hasUserTime || hasFirstPlaceTime) {
      if (recalculatedPercentBack === null) {
        setEditError('Please enter both valid race times (MM:SS or HH:MM:SS) to recalculate percent back.');
        return;
      }
      nextPercentBack = recalculatedPercentBack;
    }

    setSavingEdit(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        raceName: trimmedName,
        raceDate: editRaceDate.trim() || editingRace.RaceDate,
        raceDistance: parsedDistance,
        percentBack: nextPercentBack,
      };

      const response = await axios.put(`/api/races/update/${editingRace.ID}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const updatedRace = response?.data?.ID
        ? response.data
        : {
            ...editingRace,
            RaceName: payload.raceName,
            RaceDate: payload.raceDate,
            RaceDistance: payload.raceDistance,
            PercentBack: payload.percentBack,
          };

      setRaces((prev) =>
        sortRacesList(
          prev.map((race) => (race.ID === editingRace.ID ? updatedRace : race)),
          sortConfig
        )
      );
      setEditingRace(null);
    } catch (err) {
      const serverMsg = err?.response?.data?.error;
      setEditError(serverMsg || 'Failed to update race');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    const nextSort = { key, direction };
    setSortConfig(nextSort);
    setRaces((prev) => sortRacesList(prev, nextSort));
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: { xs: 3, sm: 4 } }}>
        <Card>
          <CardContent>
            <Typography variant="h4" component="h1" gutterBottom>
              Race Data
            </Typography>
            <TextField
              fullWidth
              label="Filter by Race Name"
              variant="outlined"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              sx={{ mb: 3 }}
            />
            {error && <Typography color="error">{error}</Typography>}
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell onClick={() => handleSort('RaceName')}>
                      <TableSortLabel
                        active={sortConfig.key === 'RaceName'}
                        direction={sortConfig.key === 'RaceName' ? sortConfig.direction : 'asc'}
                      >
                        Race Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell onClick={() => handleSort('RaceDate')}>
                      <TableSortLabel
                        active={sortConfig.key === 'RaceDate'}
                        direction={sortConfig.key === 'RaceDate' ? sortConfig.direction : 'asc'}
                      >
                        Date
                      </TableSortLabel>
                    </TableCell>
                    <TableCell onClick={() => handleSort('RaceDistance')}>
                      <TableSortLabel
                        active={sortConfig.key === 'RaceDistance'}
                        direction={sortConfig.key === 'RaceDistance' ? sortConfig.direction : 'asc'}
                      >
                        Distance (km)
                      </TableSortLabel>
                    </TableCell>
                    <TableCell onClick={() => handleSort('PercentBack')}>
                      <TableSortLabel
                        active={sortConfig.key === 'PercentBack'}
                        direction={sortConfig.key === 'PercentBack' ? sortConfig.direction : 'asc'}
                      >
                        Percent Back
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {races
                    .filter((race) =>
                      race.RaceName.toLowerCase().includes(filterText.toLowerCase())
                    )
                    .map((race) => (
                      <TableRow key={race.ID}>
                        <TableCell>{race.RaceName}</TableCell>
                        <TableCell>{race.RaceDate}</TableCell>
                        <TableCell>{race.RaceDistance}</TableCell>
                        <TableCell>{Number(race.PercentBack).toFixed(2)}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'nowrap' }}>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => handleOpenEdit(race)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              onClick={() => handleDelete(race.ID)}
                            >
                              Delete
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Box>

      <Dialog
        open={Boolean(editingRace)}
        onClose={handleCloseEdit}
        fullWidth
        maxWidth="xs"
        aria-labelledby="edit-race-dialog-title"
      >
        <DialogTitle id="edit-race-dialog-title">Edit Race</DialogTitle>
        <Box component="form" onSubmit={handleSaveEdit} noValidate>
          <DialogContent dividers>
            <TextField
              margin="normal"
              required
              fullWidth
              id="edit-race-name"
              label="Race Name"
              value={editRaceName}
              onChange={(e) => setEditRaceName(e.target.value)}
            />
            <TextField
              margin="normal"
              fullWidth
              id="edit-race-date"
              label="Race Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={editRaceDate}
              onChange={(e) => setEditRaceDate(e.target.value)}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="edit-race-distance"
              label="Race Distance (km)"
              type="number"
              inputProps={{ step: 'any', min: '0' }}
              value={editRaceDistance}
              onChange={(e) => setEditRaceDistance(e.target.value)}
            />

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom>
              Recalculate Percent Back (Optional)
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Leave times blank to keep the current percent back, or enter both times to recalculate.
            </Typography>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 1.5,
                py: 1,
                mb: 1,
                borderRadius: 1,
                bgcolor: 'action.hover',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {recalculatedPercentBack !== null ? 'New Percent Back' : 'Current Percent Back'}
              </Typography>
              <Typography variant="subtitle1" fontWeight={700} color="primary">
                {recalculatedPercentBack !== null
                  ? `${recalculatedPercentBack.toFixed(2)}%`
                  : editingRace
                    ? `${Number(editingRace.PercentBack).toFixed(2)}%`
                    : ''}
              </Typography>
            </Box>

            <TextField
              margin="normal"
              fullWidth
              id="edit-user-race-time"
              label="Your Race Time (MM:SS or HH:MM:SS)"
              value={editUserRaceTime}
              onChange={(e) => setEditUserRaceTime(formatTime(e.target.value))}
            />
            <TextField
              margin="normal"
              fullWidth
              id="edit-first-place-time"
              label="First Place Finisher Time (MM:SS or HH:MM:SS)"
              value={editFirstPlaceTime}
              onChange={(e) => setEditFirstPlaceTime(formatTime(e.target.value))}
            />

            {editError && (
              <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                {editError}
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleCloseEdit} disabled={savingEdit}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={savingEdit}>
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default RaceTable;
