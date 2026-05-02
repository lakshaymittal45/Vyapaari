import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import AnalyticsRoundedIcon from "@mui/icons-material/AnalyticsRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import InventoryRoundedIcon from "@mui/icons-material/InventoryRounded";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import NotificationBell from "./NotificationBell";
import HelpDeskWidget from "./HelpDeskWidget";
import logo from "../Logo.png";

const ROLE_CONFIG = {
  consumer: {
    label: "Consumer",
    color: "#14b8a6",
    bg: "rgba(20, 184, 166, 0.12)",
    className: "role-consumer",
  },
  shopkeeper: {
    label: "Shopkeeper",
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.12)",
    className: "role-shopkeeper",
  },
  admin: {
    label: "Admin",
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.12)",
    className: "role-admin",
  },
};

function NavButton({ to, icon, label, active }) {
  return (
    <Button
      component={Link}
      to={to}
      startIcon={icon}
      sx={{
        color: active ? "#14b8a6" : "#94a3b8",
        bgcolor: active ? "rgba(20, 184, 166, 0.08)" : "transparent",
        borderRadius: 2.5,
        px: 2,
        py: 0.8,
        fontSize: "0.82rem",
        fontWeight: active ? 700 : 500,
        transition: "all 250ms ease",
        "&:hover": {
          bgcolor: "rgba(255, 255, 255, 0.05)",
          color: "#f1f5f9",
        },
      }}
    >
      {label}
    </Button>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const role = user?.role || "consumer";
  const roleConfig = ROLE_CONFIG[role] || ROLE_CONFIG.consumer;

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <Box className={roleConfig.className}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(10, 15, 26, 0.82)",
          backdropFilter: "blur(24px) saturate(1.4)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
        }}
      >
        <Toolbar sx={{ gap: 1, flexWrap: { xs: "wrap", md: "nowrap" }, rowGap: 1 }}>
          {/* Logo */}
          <Box
            component={Link}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              textDecoration: "none",
              pr: 1,
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="Vyapaari"
              sx={{
                width: 34,
                height: 34,
                objectFit: "contain",
                filter: "drop-shadow(0 2px 8px rgba(20, 184, 166, 0.35))",
              }}
            />
            <Typography
              variant="h6"
              className="gradient-text"
              sx={{ fontWeight: 900, fontSize: "1.15rem" }}
            >
              Vyapaari
            </Typography>
          </Box>

          {/* Role-specific navigation */}
          <Stack direction="row" spacing={0.5} sx={{ ml: { xs: 0, md: 2 }, flexWrap: "wrap" }}>
            {(role === "consumer" || !user) && (
              <>
                <NavButton to="/home" icon={<HomeRoundedIcon />} label="Home" active={isActive("/home")} />
                <NavButton to="/orders" icon={<ReceiptLongRoundedIcon />} label="Orders" active={isActive("/orders")} />
              </>
            )}
            {role === "shopkeeper" && (
              <>
                <NavButton to="/shopkeeper" icon={<DashboardRoundedIcon />} label="Dashboard" active={location.pathname === "/shopkeeper"} />
                <NavButton to="/shopkeeper/shop" icon={<StorefrontRoundedIcon />} label="Shop" active={isActive("/shopkeeper/shop")} />
                <NavButton to="/shopkeeper/products" icon={<InventoryRoundedIcon />} label="Products" active={isActive("/shopkeeper/products")} />
                <NavButton to="/shopkeeper/orders" icon={<ReceiptLongRoundedIcon />} label="Orders" active={isActive("/shopkeeper/orders")} />
                <NavButton to="/shopkeeper/analytics" icon={<AnalyticsRoundedIcon />} label="Analytics" active={isActive("/shopkeeper/analytics")} />
              </>
            )}
            {role === "admin" && (
              <>
                <NavButton to="/admin" icon={<AdminPanelSettingsRoundedIcon />} label="Panel" active={location.pathname === "/admin"} />
                <NavButton to="/admin/analytics" icon={<AnalyticsRoundedIcon />} label="Analytics" active={isActive("/admin/analytics")} />
              </>
            )}
          </Stack>

          {/* Right side */}
          <Box
            sx={{
              ml: { xs: 0, md: "auto" },
              display: "flex",
              alignItems: "center",
              gap: 1,
              width: { xs: "100%", md: "auto" },
              justifyContent: { xs: "flex-end", md: "flex-end" },
            }}
          >
            {/* Cart badge - only for consumers */}
            {(role === "consumer" || !user) && (
              <Tooltip title="Cart">
                <IconButton
                  component={Link}
                  to="/cart"
                  sx={{ color: "#94a3b8" }}
                >
                  <Badge badgeContent={items.length} color="primary">
                    <ShoppingCartRoundedIcon />
                  </Badge>
                </IconButton>
              </Tooltip>
            )}

            {user && <NotificationBell />}

            {user ? (
              <Stack direction="row" alignItems="center" spacing={1.2}>
                {/* Role badge */}
                <Chip
                  size="small"
                  label={roleConfig.label}
                  sx={{
                    bgcolor: roleConfig.bg,
                    color: roleConfig.color,
                    fontWeight: 700,
                    fontSize: "0.7rem",
                    height: 26,
                    border: `1px solid ${roleConfig.color}33`,
                  }}
                />

                {/* User avatar */}
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: roleConfig.bg,
                    color: roleConfig.color,
                    fontSize: "0.8rem",
                    fontWeight: 800,
                    border: `2px solid ${roleConfig.color}44`,
                  }}
                >
                  {(user.name || "U")[0].toUpperCase()}
                </Avatar>

                <Typography
                  variant="body2"
                  sx={{
                    color: "#f1f5f9",
                    fontWeight: 600,
                    display: { xs: "none", md: "block" },
                  }}
                >
                  {user.name}
                </Typography>

                <Tooltip title="Logout">
                  <IconButton
                    size="small"
                    onClick={() => {
                      logout();
                      navigate("/login");
                    }}
                    sx={{
                      color: "#94a3b8",
                      "&:hover": { color: "#f43f5e", bgcolor: "rgba(244, 63, 94, 0.08)" },
                    }}
                  >
                    <LogoutRoundedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : (
              <Button
                component={Link}
                to="/login"
                variant="contained"
                size="small"
                sx={{ px: 3 }}
              >
                Login
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        sx={{
          p: { xs: 2, md: 3 },
          maxWidth: 1400,
          mx: "auto",
          width: "100%",
        }}
        className="fade-in"
      >
        <Outlet />
      </Box>

      {user && <HelpDeskWidget />}
    </Box>
  );
}
