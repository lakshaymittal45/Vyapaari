import { createTheme } from "@mui/material/styles";

export const AppTheme = createTheme({
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    h3: { fontWeight: 800, letterSpacing: -1.2, lineHeight: 1.15 },
    h4: { fontWeight: 800, letterSpacing: -0.6, lineHeight: 1.2 },
    h5: { fontWeight: 700, letterSpacing: -0.3, lineHeight: 1.25 },
    h6: { fontWeight: 700, letterSpacing: -0.1, lineHeight: 1.3 },
    subtitle1: { fontWeight: 600, letterSpacing: 0 },
    subtitle2: { fontWeight: 600, fontSize: "0.8rem" },
    body1: { fontSize: "0.95rem", lineHeight: 1.6 },
    body2: { fontSize: "0.85rem", lineHeight: 1.55 },
    button: { fontWeight: 700, textTransform: "none", letterSpacing: 0.2 },
  },
  palette: {
    mode: "dark",
    primary: {
      main: "#14b8a6",
      dark: "#0d9488",
      light: "#5eead4",
      contrastText: "#021a18",
    },
    secondary: {
      main: "#f59e0b",
      dark: "#d97706",
      light: "#fbbf24",
      contrastText: "#1a0f00",
    },
    error: {
      main: "#f43f5e",
      dark: "#e11d48",
    },
    warning: {
      main: "#f59e0b",
      dark: "#d97706",
    },
    success: {
      main: "#22c55e",
      dark: "#16a34a",
    },
    info: {
      main: "#6366f1",
      light: "#818cf8",
    },
    background: {
      default: "#0a0f1a",
      paper: "rgba(22, 33, 62, 0.55)",
    },
    text: {
      primary: "#f1f5f9",
      secondary: "#94a3b8",
    },
    divider: "rgba(255, 255, 255, 0.06)",
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage: "none",
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: "rgba(22, 33, 62, 0.55)",
          backdropFilter: "blur(20px) saturate(1.3)",
          border: "1px solid rgba(255, 255, 255, 0.06)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
          transition: "all 350ms cubic-bezier(0.22, 1, 0.36, 1)",
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: "rgba(22, 33, 62, 0.55)",
          backdropFilter: "blur(20px) saturate(1.3)",
          border: "1px solid rgba(255, 255, 255, 0.06)",
          borderRadius: 20,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
          transition: "all 350ms cubic-bezier(0.22, 1, 0.36, 1)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: "10px 20px",
          fontWeight: 700,
          fontSize: "0.875rem",
          transition: "all 250ms cubic-bezier(0.22, 1, 0.36, 1)",
        },
        contained: {
          background: "linear-gradient(135deg, #14b8a6 0%, #0ea5e9 100%)",
          boxShadow: "0 4px 16px rgba(20, 184, 166, 0.3)",
          "&:hover": {
            background: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)",
            boxShadow: "0 6px 24px rgba(20, 184, 166, 0.4)",
            transform: "translateY(-1px)",
          },
        },
        outlined: {
          borderColor: "rgba(255, 255, 255, 0.12)",
          color: "#f1f5f9",
          "&:hover": {
            borderColor: "#14b8a6",
            backgroundColor: "rgba(20, 184, 166, 0.08)",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            "& fieldset": {
              borderColor: "rgba(255, 255, 255, 0.1)",
              transition: "border-color 250ms ease",
            },
            "&:hover fieldset": {
              borderColor: "rgba(255, 255, 255, 0.2)",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#14b8a6",
              boxShadow: "0 0 0 3px rgba(20, 184, 166, 0.15)",
            },
          },
          "& .MuiInputLabel-root": {
            color: "#94a3b8",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
          fontSize: "0.75rem",
          letterSpacing: 0.3,
        },
        filled: {
          backdropFilter: "blur(8px)",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          border: "1px solid rgba(255, 255, 255, 0.06)",
          backdropFilter: "blur(12px)",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundImage: "none",
          backgroundColor: "rgba(22, 33, 62, 0.92)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        },
      },
    },
    MuiRating: {
      styleOverrides: {
        root: {
          color: "#f59e0b",
        },
      },
    },
  },
});
