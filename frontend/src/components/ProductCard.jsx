import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  IconButton,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import AddShoppingCartRoundedIcon from "@mui/icons-material/AddShoppingCartRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";

export default function ProductCard({ product, onAdd, quantity = 0, onIncrease, onDecrease }) {
  const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
  const imageSrc = product.image_url
    ? product.image_url.startsWith("http")
      ? product.image_url
      : `${apiBase}${product.image_url}`
    : "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=60";

  return (
    <Card
      className="hover-lift"
      sx={{
        overflow: "hidden",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {/* Gradient top accent */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: "linear-gradient(90deg, #14b8a6, #0ea5e9)",
          zIndex: 2,
        }}
      />

      <Box sx={{ overflow: "hidden" }}>
        <CardMedia
          component="img"
          height="170"
          image={imageSrc}
          alt={product.name}
          sx={{
            objectFit: "cover",
            transition: "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
            "&:hover": { transform: "scale(1.08)" },
          }}
        />
      </Box>

      <CardContent sx={{ flex: 1, pb: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
          <Typography variant="h6" sx={{ lineHeight: 1.2, fontSize: "1rem" }}>
            {product.name}
          </Typography>
          <Chip
            size="small"
            label={product.availability ? "In Stock" : "Out"}
            sx={{
              bgcolor: product.availability
                ? "rgba(34, 197, 94, 0.12)"
                : "rgba(244, 63, 94, 0.12)",
              color: product.availability ? "#22c55e" : "#f43f5e",
              fontWeight: 700,
              fontSize: "0.7rem",
              height: 24,
              border: `1px solid ${product.availability ? "#22c55e33" : "#f43f5e33"}`,
            }}
          />
        </Stack>

        <Typography
          variant="body2"
          sx={{ color: "#94a3b8", mb: 1.5, minHeight: 34, lineHeight: 1.5 }}
        >
          {product.description || "Fresh pick from your local store."}
        </Typography>

        <Typography
          variant="h6"
          className="gradient-text"
          sx={{ fontWeight: 900, fontSize: "1.15rem" }}
        >
          ₹{product.price}
        </Typography>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2 }}>
        {quantity > 0 ? (
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: "100%" }}>
            <IconButton
              size="small"
              onClick={() => onDecrease?.(product)}
              sx={{
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#94a3b8",
                width: 32,
                height: 32,
              }}
            >
              <RemoveRoundedIcon fontSize="small" />
            </IconButton>

            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#14b8a6" }}>
              In cart: {quantity}
            </Typography>

            <IconButton
              size="small"
              onClick={() => onIncrease?.(product)}
              sx={{
                border: "1px solid rgba(20,184,166,0.35)",
                color: "#14b8a6",
                width: 32,
                height: 32,
              }}
            >
              <AddRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>
        ) : (
          <Button
            fullWidth
            variant="contained"
            size="small"
            disabled={!product.availability}
            onClick={() => onAdd(product)}
            startIcon={<AddShoppingCartRoundedIcon />}
            sx={{ py: 1 }}
          >
            Add to Cart
          </Button>
        )}
      </CardActions>
    </Card>
  );
}
