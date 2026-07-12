import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Tooltip
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PageTitle from "../components/PageTitle";
import StatusChip from "../components/StatusChip";
import { userService } from "../services/userService";
import { apiMessage } from "../services/api";

const emptyForm = { first_name: "", last_name: "", email: "", phone: "", role: "STUDENT", is_active: true };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try { setUsers(await userService.list()); setError(""); } catch (e) { setError(apiMessage(e)); }
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    try {
      const payload = editing ? form : Object.fromEntries(Object.entries(form).filter(([k]) => k !== "is_active"));
      editing ? await userService.update(editing.id, payload) : await userService.create(payload);
      setOpen(false); setEditing(null); setForm(emptyForm); await load();
    } catch (e) { setError(apiMessage(e)); }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try { await userService.delete(id); await load(); } catch (e) { setError(apiMessage(e)); }
  };

  return (
    <>
      <PageTitle title="Users" subtitle="Gérer les étudiants, professeurs et administrateurs">
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setEditing(null); setForm(emptyForm); setOpen(true); }}>Ajouter un utilisateur</Button>
      </PageTitle>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper elevation={0} sx={{ border: "1px solid #E6EBF0" }}>
        <TableContainer><Table>
          <TableHead><TableRow><TableCell>Nom</TableCell><TableCell>Email</TableCell><TableCell>Téléphone</TableCell><TableCell>Rôle</TableCell><TableCell>Statut</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {users.map((u) => <TableRow key={u.id}>
              <TableCell>{u.first_name} {u.last_name}</TableCell><TableCell>{u.email}</TableCell><TableCell>{u.phone}</TableCell><TableCell>{u.role}</TableCell>
              <TableCell><StatusChip status={u.is_active ? "ACTIVE" : "INACTIVE"} /></TableCell>
              <TableCell align="right">
                <Tooltip title="Modifier"><IconButton onClick={() => { setEditing(u); setForm({ first_name: u.first_name, last_name: u.last_name, email: u.email, phone: u.phone, role: u.role, is_active: u.is_active }); setOpen(true); }}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                <Tooltip title="Supprimer"><IconButton color="error" onClick={() => remove(u.id)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
              </TableCell>
            </TableRow>)}
            {!users.length && <TableRow><TableCell colSpan={6}>Aucun utilisateur.</TableCell></TableRow>}
          </TableBody>
        </Table></TableContainer>
      </Paper>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}</DialogTitle>
        <DialogContent><Box sx={{ display: "grid", gridTemplateColumns: { sm: "1fr 1fr" }, gap: 2, mt: 1 }}>
          <TextField label="Prénom" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          <TextField label="Nom" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          <TextField label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <TextField label="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <TextField select label="Rôle" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <MenuItem value="STUDENT">STUDENT</MenuItem><MenuItem value="PROFESSOR">PROFESSOR</MenuItem><MenuItem value="ADMIN">ADMIN</MenuItem>
          </TextField>
          {editing && <TextField select label="Statut" value={String(form.is_active)} onChange={(e) => setForm({ ...form, is_active: e.target.value === "true" })}>
            <MenuItem value="true">Actif</MenuItem><MenuItem value="false">Inactif</MenuItem>
          </TextField>}
        </Box></DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Annuler</Button><Button variant="contained" onClick={submit}>Enregistrer</Button></DialogActions>
      </Dialog>
    </>
  );
}
