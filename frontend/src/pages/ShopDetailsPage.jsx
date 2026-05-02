import { useEffect, useState } from "react";
import { Box, Chip, Divider, Grid2, Paper, Stack, Typography } from "@mui/material";
import { useParams } from "react-router-dom";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import DirectionsBikeRoundedIcon from "@mui/icons-material/DirectionsBikeRounded";

import { getOffers } from "../api/advancedApi";
import { getProducts, getShop } from "../api/shopApi";
import ProductCard from "../components/ProductCard";
import ReviewsSection from "../components/ReviewsSection";
import ShopMapCard from "../components/ShopMapCard";
import { useCart } from "../context/CartContext";

export default function ShopDetailsPage() {
  const { shopId } = useParams();
  const { addToCart, getItemQuantity, updateQuantity } = useCart();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    getShop(shopId).then(setShop);
    getProducts({ shop_id: shopId }).then((res) => setProducts(res.items || []));
    getOffers(true).then((res) => {
      const filtered = (res.items || []).filter((offer) => !offer.shop_id || offer.shop_id === shopId);
      setOffers(filtered);
    });
  }, [shopId]);

  if (!shop) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography sx={{ color: "#94a3b8" }}>Loading shop details...</Typography>
      </Box>
    );
  }

  return (
    <Stack spacing={3} className="stagger-children">
      {/* Premium Shop Header (Cover style) */}
      <Paper
        sx={{
          borderRadius: 5,
          position: "relative",
          overflow: "hidden",
          border: "none",
        }}
      >
        <Box
          sx={{
            height: 180,
            background: "linear-gradient(135deg, #0ea5e9, #14b8a6)",
            position: "relative",
          }}
        >
          {/* Top-right rating badge */}
          <Box
            sx={{
              position: "absolute",
              top: 24,
              right: 24,
              bgcolor: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(8px)",
              color: "#fff",
              px: 2,
              py: 1,
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <StarRoundedIcon sx={{ color: "#fbbf24", fontSize: 20 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1 }}>
              {shop.avg_rating || "New"}
            </Typography>
          </Box>
        </Box>

        <Box className="glass-panel" sx={{ p: 4, pt: 0, position: "relative" }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems={{ xs: "center", md: "flex-end" }} sx={{ mt: -6 }}>
            <Box
              sx={{
                width: 120,
                height: 120,
                borderRadius: 4,
                bgcolor: "#0a0f1a",
                border: "4px solid rgba(22, 33, 62, 1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
              }}
            >
              <StorefrontRoundedIcon sx={{ fontSize: 64, color: "#14b8a6" }} />
            </Box>
            
            <Box sx={{ flex: 1, textAlign: { xs: "center", md: "left" } }}>
              <Typography variant="h3" sx={{ mb: 0.5 }}>{shop.name}</Typography>
              <Typography variant="subtitle1" sx={{ color: "#94a3b8", mb: 2 }}>{shop.category}</Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap justifyContent={{ xs: "center", md: "flex-start" }}>
                <Chip
                  icon={<PlaceRoundedIcon sx={{ fontSize: 16 }} />}
                  label={shop.address}
                  sx={{ bgcolor: "rgba(255,255,255,0.05)", color: "#f1f5f9" }}
                />
                <Chip
                  icon={<DirectionsBikeRoundedIcon sx={{ fontSize: 16 }} />}
                  label={shop.delivery_available ? "Delivery Available" : "Pickup Only"}
                  sx={{
                    bgcolor: shop.delivery_available ? "rgba(20,184,166,0.12)" : "rgba(255,255,255,0.05)",
                    color: shop.delivery_available ? "#14b8a6" : "#94a3b8",
                  }}
                />
                {shop.base_delivery_minutes && shop.delivery_available && (
                  <Chip
                    icon={<AccessTimeRoundedIcon sx={{ fontSize: 16 }} />}
                    label={`${shop.base_delivery_minutes} mins`}
                    sx={{ bgcolor: "rgba(255,255,255,0.05)", color: "#f1f5f9" }}
                  />
                )}
              </Stack>
            </Box>
          </Stack>
        </Box>
      </Paper>

      {/* Offers Strip */}
      {!!offers.length && (
        <Paper
          className="glass-panel shimmer"
          sx={{
            p: 2.5,
            borderRadius: 4,
            border: "1px dashed rgba(245, 158, 11, 0.5)",
            bgcolor: "rgba(245, 158, 11, 0.05)",
          }}
        >
          <Typography variant="h6" sx={{ color: "#f59e0b", mb: 1.5 }}>
            🎉 Available Offers
          </Typography>
          <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
            {offers.map((offer) => (
              <Chip
                key={offer.id}
                label={`${offer.title} (${offer.offer_type})`}
                sx={{
                  bgcolor: "rgba(245, 158, 11, 0.15)",
                  color: "#fbbf24",
                  fontWeight: 700,
                  px: 1,
                  py: 2.5,
                  borderRadius: 2,
                }}
              />
            ))}
          </Stack>
        </Paper>
      )}

      {/* Main Content Layout */}
      <Grid2 container spacing={4}>
        <Grid2 size={{ xs: 12, md: 8 }}>
          <Box mb={3}>
            <Typography variant="h5" sx={{ mb: 2, pb: 1, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
              Menu
            </Typography>
            <Grid2 container spacing={2}>
              {products.map((product) => (
                <Grid2 key={product.id} size={{ xs: 12, sm: 6 }}>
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
          <ReviewsSection shopId={shopId} />
        </Grid2>

        {/* Sidebar */}
        <Grid2 size={{ xs: 12, md: 4 }}>
          <Stack spacing={3} position="sticky" top={24}>
            <ShopMapCard latitude={shop?.latitude} longitude={shop?.longitude} />
            <Paper className="glass-panel" sx={{ p: 3, borderRadius: 4 }}>
              <Typography variant="h6" mb={2}>Shop Information</Typography>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>Status</Typography>
                  <Typography variant="body2" sx={{ color: "#22c55e", fontWeight: 700 }}>Open Now</Typography>
                </Box>
                <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>Distance</Typography>
                  <Typography variant="body2">{shop.distance_km ? `${shop.distance_km} km` : "Location access needed"}</Typography>
                </Box>
                <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>Description</Typography>
                  <Typography variant="body2" sx={{ color: "#94a3b8" }}>{shop.description || "No description provided."}</Typography>
                </Box>
              </Stack>
            </Paper>
          </Stack>
        </Grid2>
      </Grid2>
    </Stack>
  );
}
