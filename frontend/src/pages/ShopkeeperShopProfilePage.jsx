import { useEffect, useState } from "react";
import { Alert, Box, Button, Grid2, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

import { api } from "../api/client";
import LocationPickerMap from "../components/LocationPickerMap";

const initialForm = {
  name: "",
  description: "",
  category: "grocery",
  address: "",
  distance_km: "2",
  delivery_available: true,
  base_delivery_minutes: "30",
  latitude: "",
  longitude: "",
};

export default function ShopkeeperShopProfilePage() {
  const [shop, setShop] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const isErrorMessage = message.includes("Failed");

  async function loadMine() {
    const res = await api.get("/shops/me");
    const first = (res.data.items || [])[0] || null;
    setShop(first);
    if (first) {
      setForm({
        name: first.name || "",
        description: first.description || "",
        category: first.category || "grocery",
        address: first.address || "",
        distance_km: String(first.distance_km || 2),
        delivery_available: Boolean(first.delivery_available),
        base_delivery_minutes: String(first.base_delivery_minutes || 30),
        latitude: first.latitude != null ? String(first.latitude) : "",
        longitude: first.longitude != null ? String(first.longitude) : "",
      });
    }
  }

  useEffect(() => {
    loadMine();
  }, []);

  async function save() {
    setLoading(true);
    setMessage("");
    try {
      const payload = {
        ...form,
        distance_km: Number(form.distance_km),
        base_delivery_minutes: Number(form.base_delivery_minutes),
        latitude: form.latitude === "" ? null : Number(form.latitude),
        longitude: form.longitude === "" ? null : Number(form.longitude),
      };

      if (shop?.id) {
        await api.patch(`/shops/${shop.id}`, payload);
        setMessage("Shop profile fully updated!");
      } else {
        const res = await api.post("/shops", payload);
        setShop(res.data);
        setMessage("Shop profile created. Awaiting admin approval.");
      }
      await loadMine();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setMessage("Failed to save shop profile.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack spacing={4} className="role-shopkeeper">
      <Box>
        <Typography variant="h4" sx={{ color: "#f59e0b", mb: 0.5 }}>
          Shop Profile
        </Typography>
        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
          Set up your store details, location, and delivery capabilities. Your customers will see these details on your shop page.
        </Typography>
      </Box>

      {message && (
        <Alert severity={isErrorMessage ? "error" : "success"} sx={{ borderRadius: 3 }}>
          {message}
        </Alert>
      )}

      {shop && !shop.approved && (
        <Alert severity="warning" sx={{ borderRadius: 3 }}>
          Your shop is currently pending approval by the Admin. Consumers cannot see your shop until approved.
        </Alert>
      )}

      <Paper className="glass-panel" sx={{ p: { xs: 3, md: 4 }, borderRadius: 4, position: "relative" }}>
        <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #f59e0b, #ef4444)" }} />
        <Stack direction="row" spacing={1} alignItems="center" mb={4}>
          <StorefrontRoundedIcon sx={{ color: "#f59e0b", fontSize: 26 }} />
          <Typography variant="h6">General Details</Typography>
        </Stack>

        <Grid2 container spacing={3}>
          <Grid2 size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Shop Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Sharma Kirana Store" />
          </Grid2>
          <Grid2 size={{ xs: 12, md: 6 }}>
            <TextField select fullWidth label="Category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
              <MenuItem value="grocery">Grocery & Essentials</MenuItem>
              <MenuItem value="clothing">Clothing & Apparel</MenuItem>
              <MenuItem value="electronics">Electronics & Gadgets</MenuItem>
              <MenuItem value="food">Restaurant / Food</MenuItem>
            </TextField>
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={3} label="Description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Tell customers what you sell..." />
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <TextField fullWidth label="Complete Address" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} placeholder="Floor, Building, Street, City" />
          </Grid2>

          {/* Location & Delivery settings */}
          <Grid2 size={{ xs: 12 }} sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ color: "#94a3b8", mb: 2, textTransform: "uppercase", letterSpacing: 1 }}>Delivery Settings</Typography>
          </Grid2>
          <Grid2 size={{ xs: 12, md: 4 }}>
            <TextField fullWidth label="Delivery Radius (km)" type="number" value={form.distance_km} onChange={(e) => setForm((p) => ({ ...p, distance_km: e.target.value }))} />
          </Grid2>
          <Grid2 size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth label="Delivery Capability" value={String(form.delivery_available)} onChange={(e) => setForm((p) => ({ ...p, delivery_available: e.target.value === "true" }))}>
              <MenuItem value="true">✅ Delivery Available</MenuItem>
              <MenuItem value="false">🏪 Pickup Only</MenuItem>
            </TextField>
          </Grid2>
          <Grid2 size={{ xs: 12, md: 4 }}>
            <TextField fullWidth label="Base Delivery Time (minutes)" type="number" value={form.base_delivery_minutes} onChange={(e) => setForm((p) => ({ ...p, base_delivery_minutes: e.target.value }))} disabled={!form.delivery_available} />
          </Grid2>

          <Grid2 size={{ xs: 12 }} sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ color: "#94a3b8", mb: 2, textTransform: "uppercase", letterSpacing: 1 }}>Location Map</Typography>
            <LocationPickerMap
              latitude={form.latitude}
              longitude={form.longitude}
              onChange={(pos) => setForm((p) => ({ ...p, latitude: String(pos.lat), longitude: String(pos.lng) }))}
            />
          </Grid2>

          <Grid2 size={{ xs: 12 }} sx={{ mt: 2 }}>
            <Stack spacing={1.25} alignItems="flex-start">
              <Button
                variant="contained"
                size="large"
                startIcon={<SaveRoundedIcon />}
                onClick={save}
                disabled={loading}
                sx={{
                  py: 1.5,
                  px: 4,
                  bgcolor: "#f59e0b",
                  color: "#fff",
                  "&:hover": { bgcolor: "#d97706" }
                }}
              >
                {loading ? "Saving..." : "Save Shop Profile"}
              </Button>

              {loading && (
                <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                  Saving your latest shop details...
                </Typography>
              )}

              {!loading && message && (
                <Alert severity={isErrorMessage ? "error" : "success"} sx={{ borderRadius: 2, width: "100%" }}>
                  {isErrorMessage ? message : "Saved. Your latest profile changes are now synced."}
                </Alert>
              )}
            </Stack>
          </Grid2>
        </Grid2>
      </Paper>
    </Stack>
  );
}
