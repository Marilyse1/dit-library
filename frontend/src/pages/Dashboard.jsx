import { useEffect, useState } from "react";
import { Alert, Grid, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import AccessTimeFilledRoundedIcon from "@mui/icons-material/AccessTimeFilledRounded";
import StatCard from "../components/StatCard";
import StatusChip from "../components/StatusChip";
import { bookService } from "../services/bookService";
import { userService } from "../services/userService";
import { borrowService } from "../services/borrowService";
import { apiMessage } from "../services/api";

export default function Dashboard() {
  const [data, setData] = useState({ books: [], users: [], active: [], overdue: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      bookService.listBooks(),
      userService.list(),
      borrowService.active(),
      borrowService.overdue()
    ])
      .then(([books, users, active, overdue]) => setData({ books, users, active, overdue }))
      .catch((e) => setError(apiMessage(e)));
  }, []);

  const totalCopies = data.books.reduce((sum, b) => sum + Number(b.quantity || 0), 0);

  return (
    <>
      <Typography variant="h5" mb={2.5}>Vue d'ensemble</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Grid container spacing={2.2}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="Books" value={totalCopies} subtitle={`${data.books.length} titres`} icon={<MenuBookRoundedIcon />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="Users" value={data.users.length} subtitle="Utilisateurs enregistrés" icon={<PeopleAltRoundedIcon />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="Borrowings" value={data.active.length} subtitle="Emprunts actifs" icon={<AutoStoriesRoundedIcon />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="Overdue" value={data.overdue.length} subtitle="Emprunts en retard" icon={<AccessTimeFilledRoundedIcon />} danger />
        </Grid>
      </Grid>

      <Grid container spacing={2.2} mt={0.2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper elevation={0} sx={{ mt: 2, border: "1px solid #E6EBF0" }}>
            <Typography variant="h6" p={2.2}>Emprunts récents</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>User ID</TableCell>
                    <TableCell>Book ID</TableCell>
                    <TableCell>Date limite</TableCell>
                    <TableCell>Statut</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.active.slice(0, 6).map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{String(row.user_id).slice(0, 8)}…</TableCell>
                      <TableCell>{String(row.book_id).slice(0, 8)}…</TableCell>
                      <TableCell>{new Date(row.due_date).toLocaleDateString("fr-FR")}</TableCell>
                      <TableCell><StatusChip status={row.status} /></TableCell>
                    </TableRow>
                  ))}
                  {!data.active.length && <TableRow><TableCell colSpan={4}>Aucun emprunt actif.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper elevation={0} sx={{ mt: 2, p: 2.2, border: "1px solid #E6EBF0" }}>
            <Typography variant="h6" mb={1}>Livres récents</Typography>
            {data.books.slice(-6).reverse().map((book) => (
              <div key={book.id} style={{ padding: "10px 0", borderBottom: "1px solid #edf0f3" }}>
                <Typography fontWeight={700}>{book.title}</Typography>
                <Typography variant="body2" color="text.secondary">{book.author} · {book.category?.name}</Typography>
              </div>
            ))}
            {!data.books.length && <Typography color="text.secondary">Aucun livre.</Typography>}
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
