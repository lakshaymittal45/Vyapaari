import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Grid2,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import InventoryRoundedIcon from "@mui/icons-material/InventoryRounded";
import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";

import { uploadProductImage } from "../api/advancedApi";
import { api } from "../api/client";
import { getProducts } from "../api/shopApi";

export default function ShopkeeperProductsPage() {
  const [products, setProducts] = useState([]);
  const [shopId, setShopId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    category: "grocery",
    price: "",
    stock: "",
    description: "",
    image_url: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const res = await api.get("/shops/me");
        const shop = (res.data.items || [])[0];
        if (shop) {
          setShopId(shop.id);
          const prodRes = await getProducts({ shop_id: shop.id });
          setProducts(prodRes.items || []);
        }
      } catch (err) {
        console.error("Failed to load shop/products", err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setImagePreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  async function refresh() {
    if (!shopId) return;
    const res = await getProducts({ shop_id: shopId });
    setProducts(res.items || []);
  }

  async function createProduct() {
    if (!shopId) return;
    setSubmitLoading(true);
    try {
      let imageUrl = form.image_url;
      if (imageFile) {
        const uploaded = await uploadProductImage(imageFile);
        imageUrl = uploaded.image_url;
      }

      await api.post("/products", {
        shop_id: shopId,
        name: form.name,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        description: form.description,
        image_url: imageUrl,
        availability: Number(form.stock) > 0,
      });

      setForm({ name: "", category: "grocery", price: "", stock: "", description: "", image_url: "" });
      setImageFile(null);
      setImagePreviewUrl("");
      refresh();
    } finally {
      setSubmitLoading(false);
    }
  }

  if (loading) {
    return <Typography sx={{ color: "#94a3b8" }}>Loading your catalog...</Typography>;
  }

  if (!shopId) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        You need to create a Shop Profile first before adding products. Go to Dashboard {">"} Shop Profile.
      </Alert>
    );
  }

  return (
    <Stack spacing={4} className="role-shopkeeper">
      <Box>
        <Typography variant="h4" sx={{ color: "#f59e0b", mb: 0.5 }}>
          Product Catalog
        </Typography>
        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
          Manage your items, stock availability, and prices in real-time.
        </Typography>
      </Box>

      {/* Add Product Form */}
      <Paper className="glass-panel" sx={{ p: 3, borderRadius: 4, position: "relative" }}>
        <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #f59e0b, #ef4444)" }} />
        <Stack direction="row" spacing={1} alignItems="center" mb={3}>
          <InventoryRoundedIcon sx={{ color: "#f59e0b" }} />
          <Typography variant="h6">Add New Product</Typography>
        </Stack>
        <Grid2 container spacing={2}>
          <Grid2 size={{ xs: 12, md: 4 }}>
            <TextField fullWidth label="Product Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </Grid2>
          <Grid2 size={{ xs: 12, md: 2 }}>
            <TextField select fullWidth label="Category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
              <MenuItem value="grocery">Grocery</MenuItem>
              <MenuItem value="clothing">Clothing</MenuItem>
              <MenuItem value="electronics">Electronics</MenuItem>
              <MenuItem value="food">Food & Bev</MenuItem>
            </TextField>
          </Grid2>
          <Grid2 size={{ xs: 6, md: 2 }}>
            <TextField fullWidth label="Price (₹)" type="number" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
          </Grid2>
          <Grid2 size={{ xs: 6, md: 4 }}>
            <TextField fullWidth label="Stock Quantity" type="number" value={form.stock} onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))} />
          </Grid2>
          <Grid2 size={{ xs: 12 }}>
            <TextField fullWidth multiline rows={2} label="Description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          </Grid2>
          <Grid2 size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Image URL (optional)" value={form.image_url} onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))} disabled={!!imageFile} helperText={imageFile ? "Custom file selected" : "Provide an external image URL, or upload below"} />
          </Grid2>
          <Grid2 size={{ xs: 12, md: 3 }}>
            <Stack spacing={1}>
              <Button component="label" variant="outlined" fullWidth startIcon={<CloudUploadRoundedIcon />} sx={{ height: 53 }}>
                {imageFile ? "Change File" : "Upload File"}
                <input type="file" hidden accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </Button>
              {(imageFile || form.image_url) && (
                <Button
                  variant="text"
                  color="error"
                  fullWidth
                  onClick={() => {
                    setImageFile(null);
                    setImagePreviewUrl("");
                    setForm((p) => ({ ...p, image_url: "" }));
                  }}
                >
                  Remove Image
                </Button>
              )}
            </Stack>
          </Grid2>
          <Grid2 size={{ xs: 12, md: 3 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={createProduct}
              disabled={submitLoading || !form.name || !form.price || !form.stock}
              sx={{ height: 53, bgcolor: "#f59e0b", color: "#fff", "&:hover": { bgcolor: "#d97706" } }}
            >
              {submitLoading ? "Adding..." : "Add Product"}
            </Button>
          </Grid2>

          {(imagePreviewUrl || form.image_url) && (
            <Grid2 size={{ xs: 12 }}>
              <Paper
                sx={{
                  p: 1.5,
                  borderRadius: 2.5,
                  border: "1px solid rgba(255,255,255,0.12)",
                  bgcolor: "rgba(255,255,255,0.02)",
                }}
              >
                <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", mb: 1 }}>
                  Image preview ({imageFile ? "selected file" : "image URL"})
                </Typography>
                <Box
                  component="img"
                  src={imagePreviewUrl || form.image_url}
                  alt="Selected product preview"
                  sx={{
                    width: "100%",
                    maxWidth: 260,
                    height: 180,
                    borderRadius: 2,
                    objectFit: "cover",
                    bgcolor: "rgba(255,255,255,0.05)",
                  }}
                />
              </Paper>
            </Grid2>
          )}
        </Grid2>
      </Paper>

      {/* Catalog List */}
      <Box>
        <Typography variant="h6" sx={{ mb: 2 }}>Your Inventory ({products.length})</Typography>
        <Grid2 container spacing={2} className="stagger-children">
          {products.map((item) => (
            <Grid2 key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper className="glass-panel" sx={{ p: 2, borderRadius: 3, display: "flex", gap: 2 }}>
                <Box
                  component="img"
                  src={item.image_url || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=60"}
                  sx={{ width: 80, height: 80, borderRadius: 2, objectFit: "cover", bgcolor: "rgba(255,255,255,0.05)" }}
                />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2, mb: 0.5 }}>{item.name}</Typography>
                  <Typography variant="body2" sx={{ color: "#f59e0b", fontWeight: 800, mb: 1 }}>₹{item.price}</Typography>
                  <Typography variant="caption" sx={{ display: "block", color: item.stock > 0 ? "#22c55e" : "#f43f5e", fontWeight: 700, p: 0.5, bgcolor: item.stock > 0 ? "rgba(34,197,94,0.1)" : "rgba(244,63,94,0.1)", borderRadius: 1, textAlign: "center" }}>
                    Stock: {item.stock} unit(s)
                  </Typography>
                </Box>
              </Paper>
            </Grid2>
          ))}
        </Grid2>
      </Box>
    </Stack>
  );
}
