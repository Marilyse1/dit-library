import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField, Tooltip, Typography
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import PageTitle from "../components/PageTitle";
import { bookService } from "../services/bookService";
import { apiMessage } from "../services/api";

const emptyForm = { title: "", author: "", isbn: "", quantity: 1, category_id: "" };

export default function Books() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [b, c] = await Promise.all([bookService.listBooks(), bookService.listCategories()]);
      setBooks(b); setCategories(c); setError("");
    } catch (e) { setError(apiMessage(e)); }
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    try {
      const payload = { ...form, quantity: Number(form.quantity) };
      editing ? await bookService.updateBook(editing.id, payload) : await bookService.createBook(payload);
      setOpen(false); setEditing(null); setForm(emptyForm); await load();
    } catch (e) { setError(apiMessage(e)); }
  };

  const doSearch = async () => {
    if (!search.trim()) return load();
    try { setBooks(await bookService.searchBooks(search)); } catch (e) { setError(apiMessage(e)); }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer ce livre ?")) return;
    try { await bookService.deleteBook(id); await load(); } catch (e) { setError(apiMessage(e)); }
  };

  const edit = (book) => {
    setEditing(book);
    setForm({ title: book.title, author: book.author, isbn: book.isbn, quantity: book.quantity, category_id: book.category_id });
    setOpen(true);
  };

  return (
    <>
      <PageTitle title="Books" subtitle="Gérer les ouvrages disponibles dans la bibliothèque">
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setEditing(null); setForm(emptyForm); setOpen(true); }}>Ajouter un livre</Button>
      </PageTitle>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper elevation={0} sx={{ p: 2, mb: 2, border: "1px solid #E6EBF0" }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField fullWidth size="small" placeholder="Rechercher par titre, auteur, ISBN ou catégorie..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doSearch()} />
          <Button variant="outlined" startIcon={<SearchRoundedIcon />} onClick={doSearch}>Rechercher</Button>
        </Stack>
      </Paper>
      <Paper elevation={0} sx={{ border: "1px solid #E6EBF0" }}>
        <TableContainer>
          <Table>
            <TableHead><TableRow>
              <TableCell>Titre</TableCell><TableCell>Auteur</TableCell><TableCell>Catégorie</TableCell>
              <TableCell>ISBN</TableCell><TableCell>Disponible</TableCell><TableCell align="right">Actions</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {books.map((book) => (
                <TableRow key={book.id}>
                  <TableCell><Typography fontWeight={700}>{book.title}</Typography></TableCell>
                  <TableCell>{book.author}</TableCell>
                  <TableCell>{book.category?.name || "—"}</TableCell>
                  <TableCell>{book.isbn}</TableCell>
                  <TableCell>{book.available_quantity} / {book.quantity}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Modifier"><IconButton onClick={() => edit(book)}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Supprimer"><IconButton color="error" onClick={() => remove(book.id)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {!books.length && <TableRow><TableCell colSpan={6}>Aucun livre trouvé.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Modifier le livre" : "Ajouter un livre"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
            <TextField label="Titre" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <TextField label="Auteur" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            <TextField label="ISBN" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
            <TextField select label="Catégorie" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
            <TextField type="number" label="Quantité" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} inputProps={{ min: 1 }} />
          </Box>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Annuler</Button><Button variant="contained" onClick={submit}>Enregistrer</Button></DialogActions>
      </Dialog>
    </>
  );
}
