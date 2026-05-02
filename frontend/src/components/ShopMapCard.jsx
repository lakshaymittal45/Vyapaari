import { Box, Typography } from "@mui/material";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function ShopMapCard({ latitude, longitude }) {
  const isValid = latitude != null && longitude != null && !isNaN(Number(latitude)) && !isNaN(Number(longitude));
  if (!isValid) {
    return (
      <Box className="glass-panel" sx={{ p: 4, textAlign: "center", borderRadius: 4, height: 250, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
        <PlaceRoundedIcon sx={{ fontSize: 40, color: "#64748b", mb: 1 }} />
        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
          Shop location not provided
        </Typography>
      </Box>
    );
  }

  const position = { lat: Number(latitude), lng: Number(longitude) };

  return (
    <Box sx={{ height: 250, width: "100%", borderRadius: 4, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
      <MapContainer center={position} zoom={15} style={{ height: "100%", width: "100%" }} scrollWheelZoom={true} zoomControl={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles"
        />
        <Marker position={position}>
          <Popup className="premium-popup">
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#0f172a", m: 0 }}>
              Shop Location
            </Typography>
          </Popup>
        </Marker>
      </MapContainer>
      <style>{`.map-tiles { filter: brightness(0.6) invert(1) contrast(3) hue-rotate(200deg) saturate(0.3) brightness(0.7); }
      .premium-popup .leaflet-popup-content-wrapper { border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); padding: 2px; }
      .premium-popup .leaflet-popup-content { margin: 8px 10px; }
      `}</style>
    </Box>
  );
}
