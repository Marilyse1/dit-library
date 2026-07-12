import {
  useEffect,
  useState
} from "react";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip
} from "@mui/material";

import AddRoundedIcon
  from "@mui/icons-material/AddRounded";

import EditRoundedIcon
  from "@mui/icons-material/EditRounded";

import DeleteOutlineRoundedIcon
  from "@mui/icons-material/DeleteOutlineRounded";

import LockResetRoundedIcon
  from "@mui/icons-material/LockResetRounded";

import ToggleOnRoundedIcon
  from "@mui/icons-material/ToggleOnRounded";

import ToggleOffRoundedIcon
  from "@mui/icons-material/ToggleOffRounded";

import PageTitle
  from "../components/PageTitle";

import StatusChip
  from "../components/StatusChip";

import { userService }
  from "../services/userService";

import { apiMessage }
  from "../services/api";


const emptyForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  role: "STUDENT",
  password: "",
  is_active: true
};


export default function Users() {
  const [users, setUsers] = useState([]);

  const [form, setForm] = useState(
    emptyForm
  );

  const [editing, setEditing] =
    useState(null);

  const [open, setOpen] =
    useState(false);

  const [resetUser, setResetUser] =
    useState(null);

  const [
    newPassword,
    setNewPassword
  ] = useState("");

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [loading, setLoading] =
    useState(false);


  const load = async () => {
    try {
      setLoading(true);

      const data =
        await userService.list();

      setUsers(
        Array.isArray(data)
          ? data
          : []
      );

      setError("");

    } catch (error) {
      setError(apiMessage(error));

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    load();
  }, []);


  const openCreateDialog = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setOpen(true);
  };


  const openEditDialog = (user) => {
    setEditing(user);

    setForm({
      first_name:
        user.first_name || "",

      last_name:
        user.last_name || "",

      email:
        user.email || "",

      phone:
        user.phone || "",

      role:
        user.role || "STUDENT",

      password: "",

      is_active:
        user.is_active
    });

    setError("");
    setSuccess("");
    setOpen(true);
  };


  const closeDialog = () => {
    setOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };


  const submit = async (event) => {
    event.preventDefault();

    if (
      !form.first_name.trim() ||
      !form.last_name.trim() ||
      !form.email.trim() ||
      !form.phone.trim()
    ) {
      setError(
        "Veuillez remplir tous les champs obligatoires."
      );
      return;
    }

    if (
      !editing &&
      form.password.length < 8
    ) {
      setError(
        "Le mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (editing) {
        await userService.update(
          editing.id,
          {
            first_name:
              form.first_name.trim(),

            last_name:
              form.last_name.trim(),

            email:
              form.email.trim(),

            phone:
              form.phone.trim(),

            role:
              form.role,

            is_active:
              form.is_active
          }
        );

        setSuccess(
          "Utilisateur modifié avec succès."
        );

      } else {
        await userService.create({
          first_name:
            form.first_name.trim(),

          last_name:
            form.last_name.trim(),

          email:
            form.email.trim(),

          phone:
            form.phone.trim(),

          role:
            form.role,

          password:
            form.password
        });

        setSuccess(
          "Utilisateur créé avec succès."
        );
      }

      closeDialog();
      await load();

    } catch (error) {
      setError(apiMessage(error));

    } finally {
      setLoading(false);
    }
  };


  const toggleStatus = async (user) => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await userService.update(
        user.id,
        {
          is_active:
            !user.is_active
        }
      );

      setSuccess(
        user.is_active
          ? "Utilisateur désactivé."
          : "Utilisateur réactivé."
      );

      await load();

    } catch (error) {
      setError(apiMessage(error));

    } finally {
      setLoading(false);
    }
  };


  const resetPassword = async (
    event
  ) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      setError(
        "Le nouveau mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await userService.resetPassword(
        resetUser.id,
        newPassword
      );

      setResetUser(null);
      setNewPassword("");

      setSuccess(
        "Mot de passe réinitialisé avec succès."
      );

    } catch (error) {
      setError(apiMessage(error));

    } finally {
      setLoading(false);
    }
  };


  const remove = async (userId) => {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cet utilisateur ?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await userService.delete(userId);

      setSuccess(
        "Utilisateur supprimé."
      );

      await load();

    } catch (error) {
      setError(apiMessage(error));

    } finally {
      setLoading(false);
    }
  };


  return (
    <>
      <PageTitle
        title="Users"
        subtitle="Gérer les étudiants, professeurs et administrateurs"
      >
        <Button
          variant="contained"
          startIcon={
            <AddRoundedIcon />
          }
          onClick={
            openCreateDialog
          }
        >
          Ajouter un utilisateur
        </Button>
      </PageTitle>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() =>
            setError("")
          }
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() =>
            setSuccess("")
          }
        >
          {success}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          border:
            "1px solid #E6EBF0"
        }}
      >
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  Nom
                </TableCell>

                <TableCell>
                  Email
                </TableCell>

                <TableCell>
                  Téléphone
                </TableCell>

                <TableCell>
                  Rôle
                </TableCell>

                <TableCell>
                  Statut
                </TableCell>

                <TableCell align="right">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    {user.first_name}{" "}
                    {user.last_name}
                  </TableCell>

                  <TableCell>
                    {user.email}
                  </TableCell>

                  <TableCell>
                    {user.phone}
                  </TableCell>

                  <TableCell>
                    {user.role}
                  </TableCell>

                  <TableCell>
                    <StatusChip
                      status={
                        user.is_active
                          ? "ACTIVE"
                          : "INACTIVE"
                      }
                    />
                  </TableCell>

                  <TableCell align="right">
                    <Tooltip title="Modifier">
                      <IconButton
                        onClick={() =>
                          openEditDialog(
                            user
                          )
                        }
                      >
                        <EditRoundedIcon
                          fontSize="small"
                        />
                      </IconButton>
                    </Tooltip>

                    <Tooltip
                      title={
                        user.is_active
                          ? "Désactiver"
                          : "Réactiver"
                      }
                    >
                      <IconButton
                        color={
                          user.is_active
                            ? "warning"
                            : "success"
                        }
                        onClick={() =>
                          toggleStatus(
                            user
                          )
                        }
                      >
                        {user.is_active
                          ? (
                            <ToggleOffRoundedIcon
                              fontSize="small"
                            />
                          )
                          : (
                            <ToggleOnRoundedIcon
                              fontSize="small"
                            />
                          )}
                      </IconButton>
                    </Tooltip>

                    <Tooltip
                      title="Réinitialiser le mot de passe"
                    >
                      <IconButton
                        color="primary"
                        onClick={() => {
                          setResetUser(
                            user
                          );

                          setNewPassword(
                            ""
                          );

                          setError("");
                        }}
                      >
                        <LockResetRoundedIcon
                          fontSize="small"
                        />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Supprimer">
                      <IconButton
                        color="error"
                        onClick={() =>
                          remove(user.id)
                        }
                      >
                        <DeleteOutlineRoundedIcon
                          fontSize="small"
                        />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}

              {!loading &&
                users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6}>
                      Aucun utilisateur.
                    </TableCell>
                  </TableRow>
                )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog
        open={open}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
      >
        <Box
          component="form"
          onSubmit={submit}
        >
          <DialogTitle>
            {editing
              ? "Modifier l'utilisateur"
              : "Ajouter un utilisateur"}
          </DialogTitle>

          <DialogContent>
            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr"
                },

                gap: 2,
                mt: 1
              }}
            >
              <TextField
                required
                label="Prénom"
                value={
                  form.first_name
                }
                onChange={(event) =>
                  setForm({
                    ...form,

                    first_name:
                      event.target.value
                  })
                }
              />

              <TextField
                required
                label="Nom"
                value={
                  form.last_name
                }
                onChange={(event) =>
                  setForm({
                    ...form,

                    last_name:
                      event.target.value
                  })
                }
              />

              <TextField
                required
                type="email"
                label="Email"
                value={form.email}
                onChange={(event) =>
                  setForm({
                    ...form,

                    email:
                      event.target.value
                  })
                }
              />

              <TextField
                required
                label="Téléphone"
                value={form.phone}
                onChange={(event) =>
                  setForm({
                    ...form,

                    phone:
                      event.target.value
                  })
                }
              />

              <TextField
                required
                select
                label="Rôle"
                value={form.role}
                onChange={(event) =>
                  setForm({
                    ...form,

                    role:
                      event.target.value
                  })
                }
              >
                <MenuItem value="STUDENT">
                  STUDENT
                </MenuItem>

                <MenuItem value="PROFESSOR">
                  PROFESSOR
                </MenuItem>

                <MenuItem value="ADMIN">
                  ADMIN
                </MenuItem>
              </TextField>

              {!editing && (
                <TextField
                  required
                  type="password"
                  label="Mot de passe"
                  helperText={
                    "Au moins 8 caractères"
                  }
                  value={form.password}
                  onChange={(event) =>
                    setForm({
                      ...form,

                      password:
                        event.target.value
                    })
                  }
                />
              )}

              {editing && (
                <TextField
                  select
                  label="Statut"
                  value={String(
                    form.is_active
                  )}
                  onChange={(event) =>
                    setForm({
                      ...form,

                      is_active:
                        event.target.value
                        === "true"
                    })
                  }
                >
                  <MenuItem value="true">
                    Actif
                  </MenuItem>

                  <MenuItem value="false">
                    Inactif
                  </MenuItem>
                </TextField>
              )}
            </Box>
          </DialogContent>

          <DialogActions>
            <Button
              type="button"
              onClick={
                closeDialog
              }
            >
              Annuler
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
            >
              {loading
                ? "Enregistrement..."
                : "Enregistrer"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={Boolean(resetUser)}
        onClose={() =>
          setResetUser(null)
        }
        fullWidth
        maxWidth="xs"
      >
        <Box
          component="form"
          onSubmit={resetPassword}
        >
          <DialogTitle>
            Réinitialiser le mot de passe
          </DialogTitle>

          <DialogContent>
            <Alert
              severity="info"
              sx={{
                mt: 1,
                mb: 2
              }}
            >
              Utilisateur :{" "}
              {resetUser
                ? `${resetUser.first_name} ${resetUser.last_name}`
                : ""}
            </Alert>

            <TextField
              required
              fullWidth
              type="password"
              label="Nouveau mot de passe"
              helperText={
                "Au moins 8 caractères"
              }
              value={newPassword}
              onChange={(event) =>
                setNewPassword(
                  event.target.value
                )
              }
            />
          </DialogContent>

          <DialogActions>
            <Button
              type="button"
              onClick={() =>
                setResetUser(null)
              }
            >
              Annuler
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
            >
              Réinitialiser
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
}