import { useEffect, useState } from "react";
import { Alert, Button, Paper, Rating, Stack, TextField, Typography } from "@mui/material";

import { createShopReview, getShopReviews } from "../api/advancedApi";
import { useAuth } from "../context/AuthContext";

export default function ReviewsSection({ shopId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");

  async function loadReviews() {
    const res = await getShopReviews(shopId);
    setReviews(res.items || []);
  }

  useEffect(() => {
    if (shopId) loadReviews();
  }, [shopId]);

  async function submitReview() {
    try {
      await createShopReview({ shop_id: shopId, rating, comment });
      setComment("");
      setMessage("Review submitted");
      loadReviews();
    } catch {
      setMessage("Unable to submit review");
    }
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h6">Ratings and Reviews</Typography>
      {user?.role === "consumer" ? (
        <Paper sx={{ p: 2 }}>
          <Stack spacing={1.5}>
            <Rating value={rating} onChange={(_, value) => setRating(value || 5)} />
            <TextField multiline minRows={2} label="Write your review" value={comment} onChange={(e) => setComment(e.target.value)} />
            <Button variant="contained" onClick={submitReview}>Submit Review</Button>
            {message ? <Alert severity={message.includes("submitted") ? "success" : "error"}>{message}</Alert> : null}
          </Stack>
        </Paper>
      ) : null}

      {(reviews || []).map((review) => (
        <Paper key={review.id} sx={{ p: 2 }}>
          <Stack spacing={0.5}>
            <Rating readOnly value={review.rating} />
            <Typography variant="body2" color="text.secondary">{review.comment || "No comment"}</Typography>
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
}
