import { Grid2, Paper, Typography } from "@mui/material";

import ProductCard from "./ProductCard";

function RecommendationBlock({ title, items, onAdd, getItemQuantity, onIncrease, onDecrease }) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" mb={2}>{title}</Typography>
      <Grid2 container spacing={2}>
        {items?.slice(0, 4).map((item) => (
          <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={item.id}>
            <ProductCard
              product={item}
              onAdd={onAdd}
              quantity={getItemQuantity ? getItemQuantity(item.id) : 0}
              onIncrease={onIncrease}
              onDecrease={onDecrease}
            />
          </Grid2>
        ))}
      </Grid2>
    </Paper>
  );
}

export default function RecommendationsSection({ data, onAdd, getItemQuantity, onIncrease, onDecrease }) {
  if (!data) return null;
  return (
    <Grid2 container spacing={2}>
      <Grid2 size={12}>
        <RecommendationBlock
          title="Frequently Bought Together"
          items={data.frequently_bought_together || []}
          onAdd={onAdd}
          getItemQuantity={getItemQuantity}
          onIncrease={onIncrease}
          onDecrease={onDecrease}
        />
      </Grid2>
      <Grid2 size={12}>
        <RecommendationBlock
          title="Popular Near You"
          items={data.popular_near_you || []}
          onAdd={onAdd}
          getItemQuantity={getItemQuantity}
          onIncrease={onIncrease}
          onDecrease={onDecrease}
        />
      </Grid2>
      <Grid2 size={12}>
        <RecommendationBlock
          title="Recommended for You"
          items={data.recommended_for_you || []}
          onAdd={onAdd}
          getItemQuantity={getItemQuantity}
          onIncrease={onIncrease}
          onDecrease={onDecrease}
        />
      </Grid2>
    </Grid2>
  );
}
