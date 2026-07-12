import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#005766",
      dark: "#003E49",
      light: "#E1F3F5",
      contrastText: "#FFFFFF"
    },
    secondary: {
      main: "#159DA5"
    },
    background: {
      default: "#F5F8FA",
      paper: "#FFFFFF"
    },
    error: {
      main: "#D83A4E"
    },
    success: {
      main: "#159D88"
    },
    warning: {
      main: "#E2A93B"
    },
    text: {
      primary: "#10233B",
      secondary: "#607086"
    }
  },
  shape: {
    borderRadius: 12
  },
  typography: {
    fontFamily: '"Segoe UI", Inter, Arial, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 9, boxShadow: "none" }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" }
      }
    }
  }
});

export default theme;
