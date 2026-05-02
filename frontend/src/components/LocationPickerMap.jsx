import { useEffect, useRef } from "react";
import { Box, Button, Typography, Stack } from "@mui/material";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import MyLocationRoundedIcon from "@mui/icons-material/MyLocationRounded";

// Fix Leaflet's default icon path issues
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function LocationMarker({ position, setPosition }) {
  const markerRef = useRef(null);

  useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });

  return position.lat != null && position.lng != null ? (
    <Marker
      position={position}
      draggable={true}
      ref={markerRef}
      eventHandlers={{
        dragend() {
          const marker = markerRef.current;
          if (marker != null) {
            const latlng = marker.getLatLng();
            setPosition({ lat: latlng.lat, lng: latlng.lng });
          }
        },
      }}
    />
  ) : null;
}

function RecenterMap({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center?.lat != null && center?.lng != null) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center?.lat, center?.lng, map]);

  return null;
}

export default function LocationPickerMap({ latitude, longitude, onChange }) {
  const defaultCenter = { lat: 28.7041, lng: 77.1025 }; // Default to Delhi

  const position = {
    lat: latitude ? Number(latitude) : null,
    lng: longitude ? Number(longitude) : null,
  };

  const isValidLocation = position.lat != null && position.lng != null && !isNaN(position.lat) && !isNaN(position.lng);
  const center = isValidLocation ? position : defaultCenter;

  const handleGetCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          onChange({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Could not get your location. Please check your browser permissions.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser");
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
          Drag the marker or click anywhere on the map to set your exact store location.
        </Typography>
        <Button
          size="small"
          variant="outlined"
          startIcon={<MyLocationRoundedIcon />}
          onClick={handleGetCurrentLocation}
          sx={{ borderRadius: 2 }}
        >
          Use Current Location
        </Button>
      </Stack>

      <Box sx={{ height: 350, width: "100%", borderRadius: 3, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
        <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }} scrollWheelZoom={true}>
          <RecenterMap center={center} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            className="map-tiles"
          />
          <LocationMarker position={position} setPosition={onChange} />
        </MapContainer>
        <style>{`.map-tiles { filter: brightness(0.6) invert(1) contrast(3) hue-rotate(200deg) saturate(0.3) brightness(0.7); }`}</style>
      </Box>

      {position.lat != null && position.lng != null && (
        <Typography variant="caption" sx={{ color: "#a78bfa", display: "block", mt: 1 }}>
          Selected: {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
        </Typography>
      )}
    </Box>
  );
}
