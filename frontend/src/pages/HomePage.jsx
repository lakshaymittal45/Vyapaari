import { useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid2,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import NearMeRoundedIcon from "@mui/icons-material/NearMeRounded";

import { getRecommendations } from "../api/advancedApi";
import { getShops, searchProducts } from "../api/shopApi";
import RecommendationsSection from "../components/RecommendationsSection";
import ShopCard from "../components/ShopCard";
import ProductCard from "../components/ProductCard";
import NearbyShopsMap from "../components/NearbyShopsMap";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import logo from "../Logo.png";

export default function HomePage() {
  const { user } = useAuth();
  const { addToCart, getItemQuantity, updateQuantity } = useCart();

  const [shops, setShops] = useState([]);
  const [results, setResults] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [geo, setGeo] = useState({ lat: null, lng: null });
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [viewMode, setViewMode] = useState("list"); // "list" | "map"
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [filters, setFilters] = useState({
    query: "",
    category: "",
    min_price: "",
    max_price: "",
    max_distance_km: "",
    availability: "",
  });

  function requestLiveLocation() {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported in this browser.");
      return;
    }

    setGeoLoading(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeo({ lat: position.coords.latitude, lng: position.coords.longitude });
        setGeoLoading(false);
      },
      () => {
        setGeoLoading(false);
        setGeoError("Could not fetch your live location. Please allow location permission and try again.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }

  useEffect(() => {
    requestLiveLocation();
  }, []);

  useEffect(() => {
    setLoading(true);
    const hasValidGeo = geo.lat != null && geo.lng != null;
    const params = {
      approved_only: true,
      max_distance_km: 10,
      user_latitude: hasValidGeo ? geo.lat : undefined,
      user_longitude: hasValidGeo ? geo.lng : undefined,
      radius_km: hasValidGeo ? 10 : undefined,
    };
    getShops(params)
      .then((res) => setShops(res.items || []))
      .catch(() => setShops([]))
      .finally(() => setLoading(false));
  }, [geo.lat, geo.lng]);

  useEffect(() => {
    if (user?.role === "consumer") {
      getRecommendations().then(setRecommendations).catch(() => {});
    }
  }, [user?.role]);

  useEffect(() => {
    const value = filters.query?.trim();
    if (!value || value.length < 2) {
      setSuggestions([]);
      return;
    }
    searchProducts({ query: value, page_size: 5 })
      .then((res) => {
        const names = (res.items || []).map((item) => item.name).filter(Boolean);
        setSuggestions(Array.from(new Set(names)));
      })
      .catch(() => setSuggestions([]));
  }, [filters.query]);

  async function handleSearch() {
    setSearchLoading(true);
    try {
      const params = {
        ...filters,
        min_price: filters.min_price ? Number(filters.min_price) : undefined,
        max_price: filters.max_price ? Number(filters.max_price) : undefined,
        max_distance_km: filters.max_distance_km ? Number(filters.max_distance_km) : undefined,
        availability: filters.availability === "" ? undefined : filters.availability === "true",
      };
      const response = await searchProducts(params);
      setResults(response.items || []);
    } finally {
      setSearchLoading(false);
    }
  }

  return (
    <Stack spacing={3} className="stagger-children">
      {/* Hero Banner */}
      <Paper
        className="glass-panel"
        sx={{
          p: { xs: 3, md: 4 },
          borderRadius: 5,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Decorative glow */}
        <Box
          sx={{
            position: "absolute",
            top: -100,
            right: -100,
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(20,184,166,0.12), transparent 70%)",
          }}
        />

        <Grid2 container spacing={3} alignItems="center" sx={{ position: "relative", zIndex: 1 }}>
          <Grid2 size={{ xs: 12, md: 7 }}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  component="img"
                  src={logo}
                  alt="Vyapaari"
                  sx={{
                    width: 44,
                    height: 44,
                    objectFit: "contain",
                    filter: "drop-shadow(0 2px 10px rgba(20,184,166,0.3))",
                  }}
                />
                <Typography variant="h3" className="gradient-text">
                  Shop Local, Live Better
                </Typography>
              </Stack>
              <Typography variant="body1" sx={{ color: "#94a3b8", maxWidth: 520, lineHeight: 1.7 }}>
                Discover trusted neighborhood stores, compare prices instantly, and track your order
                in real time — all in one platform.
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip
                  icon={<NearMeRoundedIcon sx={{ fontSize: 16 }} />}
                  label="Fast Pickup"
                  sx={{
                    bgcolor: "rgba(20,184,166,0.1)",
                    color: "#14b8a6",
                    fontWeight: 600,
                    border: "1px solid rgba(20,184,166,0.2)",
                  }}
                />
                <Chip
                  icon={<LocalOfferRoundedIcon sx={{ fontSize: 16 }} />}
                  label="Live Order Tracking"
                  sx={{
                    bgcolor: "rgba(245,158,11,0.1)",
                    color: "#f59e0b",
                    fontWeight: 600,
                    border: "1px solid rgba(245,158,11,0.2)",
                  }}
                />
                <Chip
                  icon={<StorefrontRoundedIcon sx={{ fontSize: 16 }} />}
                  label="Hyperlocal Deals"
                  sx={{
                    bgcolor: "rgba(99,102,241,0.1)",
                    color: "#818cf8",
                    fontWeight: 600,
                    border: "1px solid rgba(99,102,241,0.2)",
                  }}
                />
              </Stack>
            </Stack>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 5 }}>
            <Paper
              sx={{
                p: 2.5,
                borderRadius: 4,
                bgcolor: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                <TuneRoundedIcon sx={{ color: "#14b8a6", fontSize: 20 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Smart Product Search
                </Typography>
              </Stack>
              <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                Find the right product by category, price, distance, and stock availability — all in
                one powerful search.
              </Typography>
            </Paper>
          </Grid2>
        </Grid2>
      </Paper>

      {/* Search Panel */}
      <Paper className="glass-panel" sx={{ p: { xs: 2, md: 3 }, borderRadius: 4 }}>
        <Stack direction="row" spacing={1} alignItems="center" mb={2.5}>
          <SearchRoundedIcon sx={{ color: "#14b8a6" }} />
          <Typography variant="h5">Search Products</Typography>
        </Stack>

        <Grid2 container spacing={2}>
          <Grid2 size={{ xs: 12, md: 3 }}>
            <Autocomplete
              freeSolo
              options={suggestions}
              inputValue={filters.query}
              onInputChange={(_, value) => setFilters((p) => ({ ...p, query: value }))}
              renderInput={(params) => <TextField {...params} fullWidth label="Search products" />}
            />
          </Grid2>
          <Grid2 size={{ xs: 12, md: 2 }}>
            <TextField
              fullWidth
              label="Category"
              value={filters.category}
              onChange={(e) => setFilters((p) => ({ ...p, category: e.target.value }))}
            />
          </Grid2>
          <Grid2 size={{ xs: 6, md: 1.5 }}>
            <TextField
              fullWidth
              label="Min ₹"
              type="number"
              value={filters.min_price}
              onChange={(e) => setFilters((p) => ({ ...p, min_price: e.target.value }))}
            />
          </Grid2>
          <Grid2 size={{ xs: 6, md: 1.5 }}>
            <TextField
              fullWidth
              label="Max ₹"
              type="number"
              value={filters.max_price}
              onChange={(e) => setFilters((p) => ({ ...p, max_price: e.target.value }))}
            />
          </Grid2>
          <Grid2 size={{ xs: 6, md: 1.5 }}>
            <TextField
              fullWidth
              label="Distance"
              type="number"
              value={filters.max_distance_km}
              onChange={(e) => setFilters((p) => ({ ...p, max_distance_km: e.target.value }))}
            />
          </Grid2>
          <Grid2 size={{ xs: 6, md: 1.5 }}>
            <TextField
              select
              fullWidth
              label="Stock"
              value={filters.availability}
              onChange={(e) => setFilters((p) => ({ ...p, availability: e.target.value }))}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="true">In Stock</MenuItem>
              <MenuItem value="false">Out of Stock</MenuItem>
            </TextField>
          </Grid2>
          <Grid2 size={{ xs: 12, md: 1 }}>
            <Button
              fullWidth
              variant="contained"
              sx={{ height: "100%", minHeight: 52 }}
              onClick={handleSearch}
              disabled={searchLoading}
            >
              {searchLoading ? <CircularProgress size={22} color="inherit" /> : "Go"}
            </Button>
          </Grid2>
        </Grid2>
      </Paper>

      {/* Search Results */}
      {!!results.length && (
        <Box>
          <Stack direction="row" spacing={1} alignItems="center" mb={2}>
            <SearchRoundedIcon sx={{ color: "#14b8a6" }} />
            <Typography variant="h5">Search Results</Typography>
            <Chip label={`${results.length} found`} size="small" sx={{ bgcolor: "rgba(20,184,166,0.1)", color: "#14b8a6" }} />
          </Stack>
          <Grid2 container spacing={2} className="stagger-children">
            {results.map((product) => (
              <Grid2 key={product.id} size={{ xs: 12, sm: 6, md: 3 }}>
                <ProductCard
                  product={product}
                  onAdd={addToCart}
                  quantity={getItemQuantity(product.id)}
                  onIncrease={addToCart}
                  onDecrease={(p) => updateQuantity(p.id, getItemQuantity(p.id) - 1)}
                />
              </Grid2>
            ))}
          </Grid2>
        </Box>
      )}

      {/* Nearby Shops */}
      <Box>
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" mb={2}>
          <Stack direction="row" spacing={1} alignItems="center">
            <StorefrontRoundedIcon sx={{ color: "#14b8a6" }} />
            <Typography variant="h5">Nearby Shops</Typography>
            {shops.length > 0 && (
              <Chip
                label={`${shops.length} shops`}
                size="small"
                sx={{ bgcolor: "rgba(20,184,166,0.1)", color: "#14b8a6" }}
              />
            )}
          </Stack>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" justifyContent="flex-end">
            <Button
              size="small"
              variant="outlined"
              onClick={requestLiveLocation}
              disabled={geoLoading}
              sx={{ borderRadius: 2 }}
            >
              {geoLoading ? "Locating..." : "Use Live Location"}
            </Button>
            <Button
              size="small"
              variant={viewMode === "list" ? "contained" : "outlined"}
              onClick={() => setViewMode("list")}
              sx={{ borderRadius: 2 }}
            >
              List
            </Button>
            <Button
              size="small"
              variant={viewMode === "map" ? "contained" : "outlined"}
              onClick={() => setViewMode("map")}
              sx={{ borderRadius: 2 }}
            >
              Map
            </Button>
          </Stack>
        </Stack>

        {geoError && (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
            {geoError}
          </Alert>
        )}

        {loading ? (
          <Stack alignItems="center" py={6}>
            <CircularProgress size={32} sx={{ color: "#14b8a6" }} />
            <Typography variant="body2" sx={{ color: "#64748b", mt: 1.5 }}>
              Discovering nearby shops...
            </Typography>
          </Stack>
        ) : shops.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: "center", borderRadius: 4 }}>
            <StorefrontRoundedIcon sx={{ fontSize: 48, color: "#64748b", mb: 1 }} />
            <Typography variant="h6" sx={{ color: "#94a3b8" }}>
              No shops found nearby
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Try expanding your search distance or check back later.
            </Typography>
          </Paper>
        ) : viewMode === "map" ? (
          <NearbyShopsMap shops={shops} userGeo={geo} />
        ) : (
          <Grid2 container spacing={2} className="stagger-children">
            {shops.map((shop) => (
              <Grid2 key={shop.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ShopCard shop={shop} />
              </Grid2>
            ))}
          </Grid2>
        )}
      </Box>

      {/* Recommendations */}
      {user?.role === "consumer" && (
        <RecommendationsSection
          data={recommendations}
          onAdd={addToCart}
          getItemQuantity={getItemQuantity}
          onIncrease={addToCart}
          onDecrease={(p) => updateQuantity(p.id, getItemQuantity(p.id) - 1)}
        />
      )}
    </Stack>
  );
}
