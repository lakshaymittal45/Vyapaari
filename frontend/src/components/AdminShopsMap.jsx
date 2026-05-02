import { useState } from "react";
import { Box, Chip, Typography, Stack, Button } from "@mui/material";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

import StarRoundedIcon from "@mui/icons-material/StarRounded";
import VerifiedUserRoundedIcon from "@mui/icons-material/VerifiedUserRounded";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function AdminShopsMap({ shops }) {
  const defaultCenter = { lat: 28.7041, lng: 77.1025 }; // Default to Delhi
  
  const validShops = shops.filter(s => s.latitude != null && s.longitude != null && !isNaN(s.latitude) && !isNaN(s.longitude));

  if (validShops.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: 3 }}>
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          No shops have provided their location coordinates yet.
        </Typography>
      </Box>
    );
  }

  // Calculate center based on first shop if available
  const center = validShops.length > 0 ? { lat: validShops[0].latitude, lng: validShops[0].longitude } : defaultCenter;

  return (
    <Box sx={{ height: 400, width: "100%", borderRadius: 4, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
      <MapContainer center={center} zoom={11} style={{ height: "100%", width: "100%" }} scrollWheelZoom={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles"
        />
        {validShops.map((shop) => (
          <Marker key={shop.id} position={{ lat: shop.latitude, lng: shop.longitude }}>
            <Popup className="premium-popup">
              <Box sx={{ p: 1, minWidth: 200 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5, color: "#0f172a" }}>
                  {shop.name}
                </Typography>
                <Typography variant="body2" sx={{ mb: 1.5, color: "#475569" }}>
                  {shop.category}
                </Typography>
                
                <Stack direction="row" spacing={1} mb={1.5} flexWrap="wrap">
                  {shop.featured && <Chip icon={<StarRoundedIcon sx={{ fontSize: 14 }} />} label="Featured" size="small" sx={{ height: 20, fontSize: "0.65rem", bgcolor: "#fef3c7", color: "#d97706" }} />}
                  <Chip
                    icon={<VerifiedUserRoundedIcon sx={{ fontSize: 14 }} />}
                    label={shop.approved ? "Approved" : "Pending"}
                    size="small"
                    sx={{ height: 20, fontSize: "0.65rem", bgcolor: shop.approved ? "#ccfbf1" : "#ffe4e6", color: shop.approved ? "#0f766e" : "#e11d48" }}
                  />
                </Stack>
                <Typography variant="caption" sx={{ display: "block", color: "#64748b" }}>
                  Radius: {shop.distance_km} km
                </Typography>
              </Box>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <style>{`.map-tiles { filter: brightness(0.6) invert(1) contrast(3) hue-rotate(200deg) saturate(0.3) brightness(0.7); }
      .premium-popup .leaflet-popup-content-wrapper { border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); }
      `}</style>
    </Box>
  );
}
