import {
  useState
} from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  TextField,
  Typography
} from "@mui/material";

import LoginRoundedIcon
  from "@mui/icons-material/LoginRounded";

import {
  Navigate,
  useNavigate
} from "react-router";

import { useAuth }
  from "../context/AuthContext";

import { apiMessage }
  from "../services/api";


export default function Login() {
  const navigate = useNavigate();

  const {
    login,
    isAuthenticated
  } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  if (isAuthenticated) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }


  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      await login(
        form.email.trim(),
        form.password
      );

      navigate("/", {
        replace: true
      });

    } catch (err) {
      setError(apiMessage(err));
    } finally {
      setLoading(false);
    }
  };


  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        bgcolor: "#F5F8FA",
        p: 2
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 430,
          p: {
            xs: 3,
            sm: 5
          },
          border:
            "1px solid #E1E8ED"
        }}
      >
        <Box
          component="img"
          src="/dit-logo.png"
          alt="DIT"
          sx={{
            display: "block",
            width: "100%",
            maxWidth: 280,
            mx: "auto",
            mb: 4
          }}
        />

        <Typography
          variant="h5"
          textAlign="center"
        >
          Connexion
        </Typography>

        <Typography
          color="text.secondary"
          textAlign="center"
          sx={{
            mt: 1,
            mb: 3
          }}
        >
          Accédez à la plateforme
          DIT Library
        </Typography>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
          >
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: "grid",
            gap: 2
          }}
        >
          <TextField
            required
            type="email"
            label="Adresse email"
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
            type="password"
            label="Mot de passe"
            value={form.password}
            onChange={(event) =>
              setForm({
                ...form,
                password:
                  event.target.value
              })
            }
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={
              loading
                ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                )
                : <LoginRoundedIcon />
            }
          >
            {loading
              ? "Connexion..."
              : "Se connecter"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}