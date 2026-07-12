import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";

import PageTitle from "../components/PageTitle";
import StatusChip from "../components/StatusChip";

import { bookService } from "../services/bookService";
import { userService } from "../services/userService";
import { borrowService } from "../services/borrowService";
import { apiMessage } from "../services/api";


const emptyBorrowForm = {
  user_id: "",
  book_id: "",
  loan_days: 14,
  remarks: ""
};


const emptyReturnForm = {
  remarks: ""
};


export default function Borrowings() {
  const [tab, setTab] = useState(0);
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);

  const [open, setOpen] = useState(false);
  const [returning, setReturning] = useState(null);

  const [error, setError] = useState("");

  const [form, setForm] = useState(
    emptyBorrowForm
  );

  const [returnForm, setReturnForm] = useState(
    emptyReturnForm
  );


  const load = async () => {
    try {
      const [usersData, booksData] =
        await Promise.all([
          userService.list(),
          bookService.listBooks()
        ]);

      setUsers(usersData);
      setBooks(booksData);

      let borrowingData;

      if (tab === 0) {
        borrowingData =
          await borrowService.active();
      } else if (tab === 1) {
        borrowingData =
          await borrowService.history();
      } else {
        borrowingData =
          await borrowService.overdue();
      }

      setRows(borrowingData);
      setError("");

    } catch (error) {
      setError(apiMessage(error));
    }
  };


  useEffect(() => {
    load();
  }, [tab]);


  const createBorrow = async () => {
    if (!form.user_id) {
      setError(
        "Veuillez sélectionner un utilisateur."
      );
      return;
    }

    if (!form.book_id) {
      setError(
        "Veuillez sélectionner un livre."
      );
      return;
    }

    try {
      setError("");

      await borrowService.create({
        user_id: form.user_id,
        book_id: form.book_id,
        loan_days: Number(
          form.loan_days
        ),
        remarks:
          form.remarks.trim() || null
      });

      setOpen(false);
      setForm(emptyBorrowForm);

      await load();

    } catch (error) {
      setError(apiMessage(error));
    }
  };


  const returnBook = async () => {
    if (!returning) {
      return;
    }

    try {
      setError("");

      await borrowService.returnBook(
        returning.id,
        {
          remarks:
            returnForm.remarks.trim() || null
        }
      );

      setReturning(null);
      setReturnForm(emptyReturnForm);

      await load();

    } catch (error) {
      setError(apiMessage(error));
    }
  };


  const userName = (id) => {
    const user = users.find(
      (item) => item.id === id
    );

    return user
      ? `${user.first_name} ${user.last_name}`
      : `${String(id).slice(0, 8)}…`;
  };


  const bookName = (id) => {
    const book = books.find(
      (item) => item.id === id
    );

    return book
      ? book.title
      : `${String(id).slice(0, 8)}…`;
  };


  return (
    <>
      <PageTitle
        title="Borrowings"
        subtitle="Enregistrer les emprunts, retours et retards"
      >
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => {
            setForm(emptyBorrowForm);
            setOpen(true);
          }}
        >
          Nouvel emprunt
        </Button>
      </PageTitle>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E6EBF0"
        }}
      >
        <Tabs
          value={tab}
          onChange={(_, value) =>
            setTab(value)
          }
          sx={{ px: 2 }}
        >
          <Tab label="Actifs" />
          <Tab label="Historique" />
          <Tab label="En retard" />
        </Tabs>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  Utilisateur
                </TableCell>

                <TableCell>
                  Livre
                </TableCell>

                <TableCell>
                  Date d'emprunt
                </TableCell>

                <TableCell>
                  Date limite
                </TableCell>

                <TableCell>
                  Statut
                </TableCell>

                <TableCell>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map((borrowing) => (
                <TableRow
                  key={borrowing.id}
                >
                  <TableCell>
                    {userName(
                      borrowing.user_id
                    )}
                  </TableCell>

                  <TableCell>
                    {bookName(
                      borrowing.book_id
                    )}
                  </TableCell>

                  <TableCell>
                    {new Date(
                      borrowing.borrow_date
                    ).toLocaleDateString(
                      "fr-FR"
                    )}
                  </TableCell>

                  <TableCell>
                    {new Date(
                      borrowing.due_date
                    ).toLocaleDateString(
                      "fr-FR"
                    )}
                  </TableCell>

                  <TableCell>
                    <StatusChip
                      status={
                        borrowing.status
                      }
                    />
                  </TableCell>

                  <TableCell>
                    {!borrowing.return_date && (
                      <Button
                        size="small"
                        onClick={() => {
                          setReturning(
                            borrowing
                          );

                          setReturnForm(
                            emptyReturnForm
                          );
                        }}
                      >
                        Retourner
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}

              {!rows.length && (
                <TableRow>
                  <TableCell colSpan={6}>
                    Aucun emprunt.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Créer un emprunt
        </DialogTitle>

        <DialogContent>
          <Box
            sx={{
              display: "grid",
              gap: 2,
              mt: 1
            }}
          >
            <TextField
              required
              select
              label="Utilisateur"
              value={form.user_id}
              onChange={(event) =>
                setForm({
                  ...form,
                  user_id:
                    event.target.value
                })
              }
            >
              {users
                .filter(
                  (user) =>
                    user.is_active
                )
                .map((user) => (
                  <MenuItem
                    key={user.id}
                    value={user.id}
                  >
                    {user.first_name}{" "}
                    {user.last_name}
                    {" — "}
                    {user.role}
                  </MenuItem>
                ))}
            </TextField>

            <TextField
              required
              select
              label="Livre"
              value={form.book_id}
              onChange={(event) =>
                setForm({
                  ...form,
                  book_id:
                    event.target.value
                })
              }
            >
              {books
                .filter(
                  (book) =>
                    book.available_quantity
                    > 0
                )
                .map((book) => (
                  <MenuItem
                    key={book.id}
                    value={book.id}
                  >
                    {book.title}
                    {" ("}
                    {book.available_quantity}
                    {" disponible(s))"}
                  </MenuItem>
                ))}
            </TextField>

            <TextField
              required
              type="number"
              label="Durée (jours)"
              value={form.loan_days}
              onChange={(event) =>
                setForm({
                  ...form,
                  loan_days:
                    event.target.value
                })
              }
              inputProps={{
                min: 1,
                max: 60
              }}
            />

            <TextField
              multiline
              rows={3}
              label="Remarques"
              value={form.remarks}
              onChange={(event) =>
                setForm({
                  ...form,
                  remarks:
                    event.target.value
                })
              }
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() =>
              setOpen(false)
            }
          >
            Annuler
          </Button>

          <Button
            variant="contained"
            onClick={createBorrow}
          >
            Emprunter
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(returning)}
        onClose={() =>
          setReturning(null)
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Retourner le livre
        </DialogTitle>

        <DialogContent>
          <Box
            sx={{
              display: "grid",
              gap: 2,
              mt: 1
            }}
          >
            {returning && (
              <Alert severity="info">
                Livre :{" "}
                {bookName(
                  returning.book_id
                )}
              </Alert>
            )}

            <TextField
              multiline
              rows={3}
              label="Remarques"
              value={
                returnForm.remarks
              }
              onChange={(event) =>
                setReturnForm({
                  remarks:
                    event.target.value
                })
              }
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() =>
              setReturning(null)
            }
          >
            Annuler
          </Button>

          <Button
            variant="contained"
            onClick={returnBook}
          >
            Confirmer le retour
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}