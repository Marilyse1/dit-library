import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PageTitle from "../components/PageTitle";
import { bookService } from "../services/bookService";
import { apiMessage } from "../services/api";

const emptyForm = { name: "", description: "" };

export default function Categories() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try { setItems(await bookService.listCategories()); setError(""); }
    catch (e) { setError(apiMessage(e)); }
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    try {
      editing ? await bookService.updateCategory(editing.id, form) : await bookService.createCategory(form);
      setOpen(false); setEditing(null); setForm(emptyForm); await load();
    } catch (e) { setError(apiMessage(e)); }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer cette catégorie ?")) return;
    try { await bookService.deleteCategory(id); await load(); } catch (e) { setError(apiMessage(e)); }
  };

  return (
    <>
      <PageTitle title="Categories" subtitle="Organiser les livres par domaine">
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setEditing(null); setForm(emptyForm); setOpen(true); }}>Ajouter une catégorie</Button>
      </PageTitle>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper elevation={0} sx={{ border: "1px solid #E6EBF0" }}>
        <TableContainer><Table>
          <TableHead><TableRow><TableCell>Nom</TableCell><TableCell>Description</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {items.map((item) => <TableRow key={item.id}>
              <TableCell>{item.name}</TableCell><TableCell>{item.description || "—"}</TableCell>
              <TableCell align="right">
                <Tooltip title="Modifier"><IconButton onClick={() => { setEditing(item); setForm({ name: item.name, description: item.description || "" }); setOpen(true); }}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                <Tooltip title="Supprimer"><IconButton color="error" onClick={() => remove(item.id)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
              </TableCell>
            </TableRow>)}
            {!items.length && <TableRow><TableCell colSpan={3}>Aucune catégorie.</TableCell></TableRow>}
          </TableBody>
        </Table></TableContainer>
      </Paper>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Modifier la catégorie" : "Ajouter une catégorie"}</DialogTitle>
        <DialogContent><Box sx={{ display: "grid", gap: 2, mt: 1 }}>
          <TextField label="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="Description" multiline rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Box></DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Annuler</Button><Button variant="contained" onClick={submit}>Enregistrer</Button></DialogActions>
      </Dialog>
    </>
  );
}
