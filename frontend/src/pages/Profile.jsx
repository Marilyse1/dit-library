import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Divider,
  Grid,
  Paper,
  TextField,
  Typography
} from "@mui/material";

import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import LockResetRoundedIcon from "@mui/icons-material/LockResetRounded";

import PageTitle from "../components/PageTitle";
import { useAuth } from "../context/AuthContext";
import { apiMessage, userApi } from "../services/api";


export default function Profile() {
  const {
    user,
    refreshProfile
  } = useAuth();

  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: ""
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);


  useEffect(() => {
    if (user) {
      setProfile({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone: user.phone || ""
      });
    }
  }, [user]);


  const updateProfile = async (event) => {
    event.preventDefault();

    try {
      setSavingProfile(true);
      setProfileError("");
      setProfileSuccess("");

      await userApi.put(
        "/auth/me",
        {
          first_name: profile.first_name.trim(),
          last_name: profile.last_name.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim()
        }
      );

      await refreshProfile();

      setProfileSuccess(
        "Profil modifié avec succès."
      );

    } catch (error) {
      setProfileError(
        apiMessage(error)
      );

    } finally {
      setSavingProfile(false);
    }
  };


  const changePassword = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (
      passwordForm.new_password
      !== passwordForm.confirm_password
    ) {
      setPasswordError(
        "La confirmation ne correspond pas au nouveau mot de passe."
      );
      return;
    }

    if (passwordForm.new_password.length < 8) {
      setPasswordError(
        "Le nouveau mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }

    try {
      setSavingPassword(true);

      await userApi.put(
        "/auth/change-password",
        {
          current_password:
            passwordForm.current_password,

          new_password:
            passwordForm.new_password
        }
      );

      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });

      setPasswordSuccess(
        "Mot de passe modifié avec succès."
      );

    } catch (error) {
      setPasswordError(
        apiMessage(error)
      );

    } finally {
      setSavingPassword(false);
    }
  };


  return (
    <>
      <PageTitle
        title="Mon profil"
        subtitle="Consulter et modifier vos informations personnelles"
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              border: "1px solid #E6EBF0"
            }}
          >
            <Typography variant="h6">
              Informations personnelles
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5, mb: 3 }}
            >
              Mettez à jour les informations associées à votre compte.
            </Typography>

            {profileError && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
              >
                {profileError}
              </Alert>
            )}

            {profileSuccess && (
              <Alert
                severity="success"
                sx={{ mb: 2 }}
              >
                {profileSuccess}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={updateProfile}
              sx={{
                display: "grid",
                gap: 2
              }}
            >
              <TextField
                required
                label="Prénom"
                value={profile.first_name}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    first_name:
                      event.target.value
                  })
                }
              />

              <TextField
                required
                label="Nom"
                value={profile.last_name}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    last_name:
                      event.target.value
                  })
                }
              />

              <TextField
                required
                type="email"
                label="Adresse email"
                value={profile.email}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    email:
                      event.target.value
                  })
                }
              />

              <TextField
                required
                label="Téléphone"
                value={profile.phone}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    phone:
                      event.target.value
                  })
                }
              />

              <TextField
                label="Rôle"
                value={user?.role || ""}
                disabled
              />

              <Button
                type="submit"
                variant="contained"
                startIcon={
                  <SaveRoundedIcon />
                }
                disabled={savingProfile}
                sx={{
                  justifySelf: "start"
                }}
              >
                {savingProfile
                  ? "Enregistrement..."
                  : "Enregistrer les modifications"}
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              border: "1px solid #E6EBF0"
            }}
          >
            <Typography variant="h6">
              Modifier le mot de passe
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5, mb: 3 }}
            >
              Saisissez votre mot de passe actuel avant d’en définir un nouveau.
            </Typography>

            {passwordError && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
              >
                {passwordError}
              </Alert>
            )}

            {passwordSuccess && (
              <Alert
                severity="success"
                sx={{ mb: 2 }}
              >
                {passwordSuccess}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={changePassword}
              sx={{
                display: "grid",
                gap: 2
              }}
            >
              <TextField
                required
                type="password"
                label="Mot de passe actuel"
                value={
                  passwordForm.current_password
                }
                onChange={(event) =>
                  setPasswordForm({
                    ...passwordForm,
                    current_password:
                      event.target.value
                  })
                }
              />

              <Divider />

              <TextField
                required
                type="password"
                label="Nouveau mot de passe"
                value={
                  passwordForm.new_password
                }
                onChange={(event) =>
                  setPasswordForm({
                    ...passwordForm,
                    new_password:
                      event.target.value
                  })
                }
              />

              <TextField
                required
                type="password"
                label="Confirmer le nouveau mot de passe"
                value={
                  passwordForm.confirm_password
                }
                onChange={(event) =>
                  setPasswordForm({
                    ...passwordForm,
                    confirm_password:
                      event.target.value
                  })
                }
              />

              <Button
                type="submit"
                variant="contained"
                startIcon={
                  <LockResetRoundedIcon />
                }
                disabled={savingPassword}
                sx={{
                  justifySelf: "start"
                }}
              >
                {savingPassword
                  ? "Modification..."
                  : "Modifier le mot de passe"}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}