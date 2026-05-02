import { Box, Chip, Typography, Stack, Button } from "@mui/material";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import NearMeRoundedIcon from "@mui/icons-material/NearMeRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function RecenterMap({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center?.lat != null && center?.lng != null) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center?.lat, center?.lng, map]);

  return null;
}

export default function NearbyShopsMap({ shops, userGeo }) {
  const defaultCenter = { lat: 28.7041, lng: 77.1025 };
  
  const validShops = shops.filter(s => s.latitude != null && s.longitude != null && !isNaN(s.latitude) && !isNaN(s.longitude));

  const isValidUserGeo = userGeo?.lat != null && userGeo?.lng != null && !isNaN(userGeo.lat) && !isNaN(userGeo.lng);
  const center = isValidUserGeo ? { lat: userGeo.lat, lng: userGeo.lng } : (validShops.length > 0 ? { lat: validShops[0].latitude, lng: validShops[0].longitude } : defaultCenter);

  return (
    <Box sx={{ height: 500, width: "100%", borderRadius: 4, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
      <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }} scrollWheelZoom={true}>
        <RecenterMap center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles"
        />
        
        {/* User's Location Marker */}
        {userGeo?.lat != null && userGeo?.lng != null && (
          <Marker position={{ lat: userGeo.lat, lng: userGeo.lng }}>
             <Popup className="premium-popup">
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#0f172a" }}>Your Location</Typography>
             </Popup>
          </Marker>
        )}

        {/* Shop Markers */}
        {validShops.map((shop) => (
          <Marker key={shop.id} position={{ lat: shop.latitude, lng: shop.longitude }}>
            <Popup className="premium-popup">
              <Box sx={{ p: 1, minWidth: 200 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5, color: "#0f172a" }}>
                  {shop.name}
                </Typography>
                <Typography variant="body2" sx={{ mb: 1, color: "#475569" }}>
                  {shop.category}
                </Typography>
                
                <Stack direction="row" spacing={1} mb={2} flexWrap="wrap">
                  {shop.featured && <Chip icon={<StarRoundedIcon sx={{ fontSize: 14 }} />} label="Featured" size="small" sx={{ height: 20, fontSize: "0.65rem", bgcolor: "#fef3c7", color: "#d97706" }} />}
                  <Chip
                    icon={<NearMeRoundedIcon sx={{ fontSize: 14 }} />}
                    label={shop.distance_km ? `${shop.distance_km} km` : "Nearby"}
                    size="small"
                    sx={{ height: 20, fontSize: "0.65rem", bgcolor: "#e0f2fe", color: "#0369a1" }}
                  />
                </Stack>
                <Button 
                   component={Link} 
                   to={`/shops/${shop.id}`}
                   variant="contained" 
                   size="small" 
                   fullWidth
                   startIcon={<StorefrontRoundedIcon />}
                   sx={{ bgcolor: "#14b8a6", color: "#fff", "&:hover": { bgcolor: "#0d9488" } }}
                >
                   Visit Shop
                </Button>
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
