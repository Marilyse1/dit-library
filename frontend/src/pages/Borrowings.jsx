import { useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem,
  Paper, Tab, Tabs, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import PageTitle from "../components/PageTitle";
import StatusChip from "../components/StatusChip";
import { bookService } from "../services/bookService";
import { userService } from "../services/userService";
import { borrowService } from "../services/borrowService";
import { apiMessage } from "../services/api";

export default function Borrowings() {
  const [tab, setTab] = useState(0);
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [open, setOpen] = useState(false);
  const [returning, setReturning] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ user_id: "", book_id: "", borrowed_by: "", loan_days: 14, remarks: "" });
  const [returnForm, setReturnForm] = useState({ returned_by: "", remarks: "" });

  const admins = useMemo(() => users.filter((u) => u.role === "ADMIN" && u.is_active), [users]);

  const load = async () => {
    try {
      const [u, b] = await Promise.all([userService.list(), bookService.listBooks()]);
      setUsers(u); setBooks(b);
      const list = tab === 0 ? await borrowService.active() : tab === 1 ? await borrowService.history() : await borrowService.overdue();
      setRows(list); setError("");
    } catch (e) { setError(apiMessage(e)); }
  };
  useEffect(() => { load(); }, [tab]);

  const createBorrow = async () => {
    try {
      await borrowService.create({ ...form, loan_days: Number(form.loan_days) });
      setOpen(false); setForm({ user_id: "", book_id: "", borrowed_by: "", loan_days: 14, remarks: "" }); await load();
    } catch (e) { setError(apiMessage(e)); }
  };

  const returnBook = async () => {
    try {
      await borrowService.returnBook(returning.id, returnForm);
      setReturning(null); setReturnForm({ returned_by: "", remarks: "" }); await load();
    } catch (e) { setError(apiMessage(e)); }
  };

  const userName = (id) => {
    const u = users.find((x) => x.id === id);
    return u ? `${u.first_name} ${u.last_name}` : `${String(id).slice(0, 8)}…`;
  };
  const bookName = (id) => books.find((x) => x.id === id)?.title || `${String(id).slice(0, 8)}…`;

  return (
    <>
      <PageTitle title="Borrowings" subtitle="Enregistrer les emprunts, retours et retards">
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setOpen(true)}>Nouvel emprunt</Button>
      </PageTitle>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper elevation={0} sx={{ border: "1px solid #E6EBF0" }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2 }}>
          <Tab label="Actifs" /><Tab label="Historique" /><Tab label="En retard" />
        </Tabs>
        <TableContainer><Table>
          <TableHead><TableRow><TableCell>Utilisateur</TableCell><TableCell>Livre</TableCell><TableCell>Date d'emprunt</TableCell><TableCell>Date limite</TableCell><TableCell>Statut</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
          <TableBody>
            {rows.map((r) => <TableRow key={r.id}>
              <TableCell>{userName(r.user_id)}</TableCell><TableCell>{bookName(r.book_id)}</TableCell>
              <TableCell>{new Date(r.borrow_date).toLocaleDateString("fr-FR")}</TableCell>
              <TableCell>{new Date(r.due_date).toLocaleDateString("fr-FR")}</TableCell>
              <TableCell><StatusChip status={r.status} /></TableCell>
              <TableCell>{!r.return_date && <Button size="small" onClick={() => setReturning(r)}>Retourner</Button>}</TableCell>
            </TableRow>)}
            {!rows.length && <TableRow><TableCell colSpan={6}>Aucun emprunt.</TableCell></TableRow>}
          </TableBody>
        </Table></TableContainer>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Créer un emprunt</DialogTitle>
        <DialogContent><Box sx={{ display: "grid", gap: 2, mt: 1 }}>
          <TextField select label="Utilisateur" value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })}>
            {users.filter((u) => u.is_active).map((u) => <MenuItem key={u.id} value={u.id}>{u.first_name} {u.last_name} — {u.role}</MenuItem>)}
          </TextField>
          <TextField select label="Livre" value={form.book_id} onChange={(e) => setForm({ ...form, book_id: e.target.value })}>
            {books.filter((b) => b.available_quantity > 0).map((b) => <MenuItem key={b.id} value={b.id}>{b.title} ({b.available_quantity} disponible(s))</MenuItem>)}
          </TextField>
          <TextField select label="Bibliothécaire" value={form.borrowed_by} onChange={(e) => setForm({ ...form, borrowed_by: e.target.value })}>
            {admins.map((u) => <MenuItem key={u.id} value={u.id}>{u.first_name} {u.last_name}</MenuItem>)}
          </TextField>
          <TextField type="number" label="Durée (jours)" value={form.loan_days} onChange={(e) => setForm({ ...form, loan_days: e.target.value })} inputProps={{ min: 1, max: 60 }} />
          <TextField multiline rows={3} label="Remarques" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
        </Box></DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Annuler</Button><Button variant="contained" onClick={createBorrow}>Emprunter</Button></DialogActions>
      </Dialog>

      <Dialog open={Boolean(returning)} onClose={() => setReturning(null)} fullWidth maxWidth="sm">
        <DialogTitle>Retourner le livre</DialogTitle>
        <DialogContent><Box sx={{ display: "grid", gap: 2, mt: 1 }}>
          <TextField select label="Bibliothécaire" value={returnForm.returned_by} onChange={(e) => setReturnForm({ ...returnForm, returned_by: e.target.value })}>
            {admins.map((u) => <MenuItem key={u.id} value={u.id}>{u.first_name} {u.last_name}</MenuItem>)}
          </TextField>
          <TextField multiline rows={3} label="Remarques" value={returnForm.remarks} onChange={(e) => setReturnForm({ ...returnForm, remarks: e.target.value })} />
        </Box></DialogContent>
        <DialogActions><Button onClick={() => setReturning(null)}>Annuler</Button><Button variant="contained" onClick={returnBook}>Confirmer le retour</Button></DialogActions>
      </Dialog>
    </>
  );
}
