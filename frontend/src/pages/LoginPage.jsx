import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid2,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import PhoneIphoneRoundedIcon from "@mui/icons-material/PhoneIphoneRounded";
import LockOpenRoundedIcon from "@mui/icons-material/LockOpenRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import { useAuth } from "../context/AuthContext";
import logo from "../Logo.png";

const ROLES = [
  {
    value: "consumer",
    label: "Consumer",
    desc: "Discover shops, order & track",
    icon: <PersonRoundedIcon />,
    color: "#14b8a6",
    gradient: "linear-gradient(135deg, #14b8a6, #0ea5e9)",
    glow: "rgba(20, 184, 166, 0.2)",
  },
  {
    value: "shopkeeper",
    label: "Shopkeeper",
    desc: "Manage your shop & products",
    icon: <StorefrontRoundedIcon />,
    color: "#f59e0b",
    gradient: "linear-gradient(135deg, #f59e0b, #ef4444)",
    glow: "rgba(245, 158, 11, 0.2)",
  },
  {
    value: "admin",
    label: "Admin",
    desc: "Platform oversight & analytics",
    icon: <AdminPanelSettingsRoundedIcon />,
    color: "#a78bfa",
    gradient: "linear-gradient(135deg, #a78bfa, #6366f1)",
    glow: "rgba(167, 139, 250, 0.2)",
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { requestOtp, loginWithOtp } = useAuth();

  const [form, setForm] = useState({ phone: "", otp: "", role: "consumer", name: "" });
  const [mockOtp, setMockOtp] = useState("");
  const [error, setError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const selectedRole = ROLES.find((r) => r.value === form.role) || ROLES[0];

  async function handleSendOtp() {
    if (!form.phone.trim()) {
      setError("Please enter your phone number");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await requestOtp(form.phone);
      setMockOtp(res.otp);
      setOtpSent(true);
    } catch {
      setError("Unable to send OTP. Please check your phone number.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    if (!form.otp.trim()) {
      setError("Please enter the OTP");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await loginWithOtp(form);
      // Role-based redirect
      const role = data?.user?.role || form.role;
      if (role === "shopkeeper") navigate("/shopkeeper");
      else if (role === "admin") navigate("/admin");
      else navigate("/home");
    } catch {
      setError("Invalid OTP or phone number");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        display: "grid",
        placeItems: "center",
        minHeight: "100vh",
        p: 2,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient glow behind card */}
      <Box
        sx={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: selectedRole.glow,
          filter: "blur(120px)",
          opacity: 0.6,
          transition: "background 800ms ease",
          zIndex: 0,
        }}
      />

      <Card
        className="scale-in"
        sx={{
          width: "100%",
          maxWidth: 920,
          overflow: "hidden",
          position: "relative",
          zIndex: 1,
          borderRadius: 5,
          border: `1px solid ${selectedRole.color}22`,
        }}
      >
        <Grid2 container>
          {/* Left panel — branding */}
          <Grid2
            size={{ xs: 12, md: 5 }}
            sx={{
              background: selectedRole.gradient,
              p: { xs: 3, md: 4 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              position: "relative",
              overflow: "hidden",
              transition: "background 600ms ease",
            }}
          >
            {/* Decorative circles */}
            <Box
              sx={{
                position: "absolute",
                top: -60,
                right: -60,
                width: 200,
                height: 200,
                borderRadius: "50%",
                bgcolor: "rgba(255,255,255,0.08)",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: -40,
                left: -40,
                width: 140,
                height: 140,
                borderRadius: "50%",
                bgcolor: "rgba(255,255,255,0.06)",
              }}
            />

            <Stack spacing={2.5} sx={{ position: "relative", zIndex: 1 }}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  component="img"
                  src={logo}
                  alt="Vyapaari"
                  sx={{
                    width: 48,
                    height: 48,
                    objectFit: "contain",
                    bgcolor: "rgba(255,255,255,0.15)",
                    borderRadius: 2.5,
                    p: 0.5,
                  }}
                />
                <Typography variant="h4" sx={{ color: "white", fontWeight: 900 }}>
                  Vyapaari
                </Typography>
              </Stack>

              <Typography
                variant="h5"
                sx={{ color: "white", fontWeight: 800, lineHeight: 1.3 }}
              >
                Neighborhood commerce,
                <br />
                modern experience.
              </Typography>

              <Typography
                variant="body2"
                sx={{ color: "rgba(255,255,255,0.85)", lineHeight: 1.7 }}
              >
                Your hyperlocal marketplace connecting consumers with trusted local shops. Real-time tracking, smart discovery, and instant support.
              </Typography>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  label="🚀 Fast Pickup"
                  size="small"
                  sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "white", fontWeight: 600 }}
                />
                <Chip
                  label="📍 Live Tracking"
                  size="small"
                  sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "white", fontWeight: 600 }}
                />
                <Chip
                  label="💰 Best Deals"
                  size="small"
                  sx={{ bgcolor: "rgba(255,255,255,0.15)", color: "white", fontWeight: 600 }}
                />
              </Stack>
            </Stack>
          </Grid2>

          {/* Right panel — login form */}
          <Grid2 size={{ xs: 12, md: 7 }}>
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Typography variant="h4" sx={{ mb: 0.5 }}>
                Welcome
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Choose your role and sign in with OTP
              </Typography>

              {/* Role selector cards */}
              <Stack direction="row" spacing={1.5} sx={{ mb: 3 }}>
                {ROLES.map((role) => (
                  <Box
                    key={role.value}
                    onClick={() => setForm((prev) => ({ ...prev, role: role.value }))}
                    sx={{
                      flex: 1,
                      p: 1.5,
                      borderRadius: 3,
                      border: `2px solid ${form.role === role.value ? role.color : "rgba(255,255,255,0.06)"}`,
                      bgcolor: form.role === role.value ? `${role.color}15` : "transparent",
                      cursor: "pointer",
                      transition: "all 300ms ease",
                      textAlign: "center",
                      "&:hover": {
                        bgcolor: `${role.color}10`,
                        borderColor: `${role.color}88`,
                      },
                    }}
                  >
                    <IconButton
                      size="small"
                      disableRipple
                      sx={{
                        color: form.role === role.value ? role.color : "#64748b",
                        mb: 0.5,
                      }}
                    >
                      {role.icon}
                    </IconButton>
                    <Typography
                      variant="caption"
                      display="block"
                      sx={{
                        fontWeight: 700,
                        color: form.role === role.value ? role.color : "#94a3b8",
                      }}
                    >
                      {role.label}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <Stack spacing={2}>
                {error && (
                  <Alert severity="error" sx={{ borderRadius: 3 }}>
                    {error}
                  </Alert>
                )}
                {mockOtp && (
                  <Alert
                    severity="info"
                    icon={<LockOpenRoundedIcon />}
                    sx={{ borderRadius: 3 }}
                  >
                    Dev OTP: <strong>{mockOtp}</strong>
                  </Alert>
                )}

                <TextField
                  label="Your Name"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your name"
                />

                <TextField
                  label="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="10-digit mobile number"
                  InputProps={{
                    startAdornment: (
                      <PhoneIphoneRoundedIcon sx={{ color: "#64748b", mr: 1 }} />
                    ),
                  }}
                />

                {!otpSent ? (
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleSendOtp}
                    disabled={loading}
                    endIcon={<ArrowForwardRoundedIcon />}
                    sx={{
                      py: 1.4,
                      background: selectedRole.gradient,
                      "&:hover": { background: selectedRole.gradient, filter: "brightness(0.9)" },
                    }}
                  >
                    {loading ? "Sending..." : "Send OTP"}
                  </Button>
                ) : (
                  <>
                    <TextField
                      label="Enter OTP"
                      value={form.otp}
                      onChange={(e) => setForm((prev) => ({ ...prev, otp: e.target.value }))}
                      placeholder="6-digit OTP"
                      InputProps={{
                        startAdornment: (
                          <LockOpenRoundedIcon sx={{ color: "#64748b", mr: 1 }} />
                        ),
                      }}
                    />
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handleLogin}
                      disabled={loading}
                      endIcon={<ArrowForwardRoundedIcon />}
                      sx={{
                        py: 1.4,
                        background: selectedRole.gradient,
                        "&:hover": { background: selectedRole.gradient, filter: "brightness(0.9)" },
                      }}
                    >
                      {loading ? "Verifying..." : "Login"}
                    </Button>
                    <Button
                      variant="text"
                      size="small"
                      onClick={() => { setOtpSent(false); setMockOtp(""); }}
                      sx={{ color: "#94a3b8" }}
                    >
                      ← Change phone number
                    </Button>
                  </>
                )}
              </Stack>
            </CardContent>
          </Grid2>
        </Grid2>
      </Card>
    </Box>
  );
}
