import { useEffect, useState } from "react";
import { Alert, Box, Button, Chip, Dialog, DialogContent, DialogTitle, Divider, Grid2, Paper, Stack, Typography } from "@mui/material";
import VerifiedUserRoundedIcon from "@mui/icons-material/VerifiedUserRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import InventoryRoundedIcon from "@mui/icons-material/InventoryRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";

import {
  getAdminShopDetails,
  getCommissionReport,
  setShopFeatured,
} from "../api/advancedApi";
import { api } from "../api/client";
import AdminLiveActivity from "../components/AdminLiveActivity";
import AdminShopsMap from "../components/AdminShopsMap";

export default function AdminPanelPage() {
  const [shops, setShops] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [shopDetailsOpen, setShopDetailsOpen] = useState(false);
  const [selectedShopDetails, setSelectedShopDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  async function loadShops() {
    const response = await api.get("/admin/shops");
    setShops(response.data.items || []);
  }

  async function loadMonetization() {
    const commissionRes = await getCommissionReport();
    setCommissions(commissionRes.items || []);
  }

  async function toggleApproval(shopId, approved) {
    await api.patch(`/admin/shops/${shopId}/approval`, null, { params: { approved } });
    loadShops();
  }

  async function saveFeatured(shopId, featured, rank = 1) {
    await setShopFeatured(shopId, featured, rank);
    loadShops();
  }

  async function openShopDetails(shopId) {
    setShopDetailsOpen(true);
    setDetailsLoading(true);
    setDetailsError("");
    try {
      const data = await getAdminShopDetails(shopId);
      setSelectedShopDetails(data);
    } catch {
      setDetailsError("Failed to load shop details.");
      setSelectedShopDetails(null);
    } finally {
      setDetailsLoading(false);
    }
  }

  useEffect(() => {
    loadShops();
    loadMonetization();
  }, []);

  return (
    <Stack spacing={4} className="role-admin stagger-children">
      <Box>
        <Typography variant="h4" sx={{ color: "#a78bfa", mb: 0.5 }}>
          Admin Panel
        </Typography>
        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
          Oversee shop onboarding, toggle features, manage commissions and monitor live pulse.
        </Typography>
      </Box>

      {/* Top row insights */}
      <Grid2 container spacing={3}>
        <Grid2 size={{ xs: 12, md: 4 }}>
          <Paper className="glass-panel" sx={{ p: 3, borderRadius: 4 }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: "rgba(167, 139, 250, 0.15)", color: "#a78bfa" }}>
                <BusinessRoundedIcon sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5 }}>Total Shops</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>{shops.length}</Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid2>
        <Grid2 size={{ xs: 12, md: 8 }}>
          <AdminLiveActivity />
        </Grid2>
      </Grid2>

      <Typography variant="h5" sx={{ mt: 2 }}>Shop Management</Typography>
      <Grid2 container spacing={3}>
        {shops.map((shop) => (
          <Grid2 key={shop.id} size={{ xs: 12, md: 6 }}>
            <Paper
              className="glass-panel hover-lift"
              sx={{ p: 3, borderRadius: 4, position: "relative", overflow: "hidden" }}
            >
              <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: shop.approved ? "linear-gradient(90deg, #14b8a6, #a78bfa)" : "linear-gradient(90deg, #f43f5e, #f59e0b)" }} />
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                <Box>
                  <Typography variant="h6" sx={{ lineHeight: 1.2 }}>{shop.name}</Typography>
                  <Typography variant="body2" sx={{ color: "#94a3b8" }}>{shop.category}</Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  {shop.featured && <Chip icon={<StarRoundedIcon sx={{ fontSize: 16 }} />} label="Featured" size="small" sx={{ bgcolor: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }} />}
                  <Chip
                    icon={<VerifiedUserRoundedIcon sx={{ fontSize: 16 }} />}
                    label={shop.approved ? "Approved" : "Pending"}
                    size="small"
                    sx={{ bgcolor: shop.approved ? "rgba(20, 184, 166, 0.1)" : "rgba(244, 63, 94, 0.1)", color: shop.approved ? "#14b8a6" : "#f43f5e" }}
                  />
                </Stack>
              </Stack>
              <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
                {shop.address || "No address specified"}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {!shop.approved ? (
                  <Button size="small" variant="contained" color="success" onClick={() => toggleApproval(shop.id, true)} sx={{ borderRadius: 2 }}>
                    Approve
                  </Button>
                ) : (
                  <Button size="small" variant="outlined" color="error" onClick={() => toggleApproval(shop.id, false)} sx={{ borderRadius: 2 }}>
                    Revoke
                  </Button>
                )}
                <Button size="small" variant="outlined" sx={{ color: "#fbbf24", borderColor: "rgba(251, 191, 36, 0.3)", borderRadius: 2 }} onClick={() => saveFeatured(shop.id, !shop.featured, shop.featured ? 0 : 5)}>
                  {shop.featured ? "Unfeature" : "Feature Shop"}
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => openShopDetails(shop.id)}
                  sx={{ borderRadius: 2 }}
                >
                  View Details
                </Button>
              </Stack>
            </Paper>
          </Grid2>
        ))}
      </Grid2>

      <Typography variant="h5" sx={{ mt: 2 }}>Shops Map</Typography>
      <AdminShopsMap shops={shops} />

      <Typography variant="h5" sx={{ mt: 2 }}>Financials: Commissions (Settled Orders)</Typography>
      <Grid2 container spacing={3}>
        {commissions.length === 0 ? (
          <Grid2 size={12}>
            <Alert severity="info" sx={{ borderRadius: 3 }}>No commissions generated yet.</Alert>
          </Grid2>
        ) : (
          commissions.map((row) => (
            <Grid2 key={row.shop_id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper className="glass-panel" sx={{ p: 2.5, borderRadius: 3 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" mb={1}>
                  <PaymentsRoundedIcon sx={{ color: "#a78bfa" }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Shop {row.shop_id.slice(-6)}</Typography>
                </Stack>
                <Typography variant="h4" sx={{ fontWeight: 900, color: "#14b8a6" }}>
                  ₹{row.commission.toFixed(2)}
                </Typography>
                <Typography variant="body2" sx={{ color: "#94a3b8", mt: 0.5 }}>Platform cut earned</Typography>
              </Paper>
            </Grid2>
          ))
        )}
      </Grid2>

      <Dialog
        open={shopDetailsOpen}
        onClose={() => setShopDetailsOpen(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle sx={{ pb: 1 }}>
          {selectedShopDetails?.shop?.name || "Shop Details"}
        </DialogTitle>
        <DialogContent>
          {detailsLoading ? (
            <Typography variant="body2" sx={{ color: "#64748b" }}>Loading shop details...</Typography>
          ) : detailsError ? (
            <Alert severity="error" sx={{ borderRadius: 2 }}>{detailsError}</Alert>
          ) : !selectedShopDetails ? (
            <Alert severity="warning" sx={{ borderRadius: 2 }}>No details available.</Alert>
          ) : (
            <Stack spacing={2.5}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  Shop Snapshot
                </Typography>
                <Typography variant="body2" sx={{ color: "#475569" }}>
                  Category: {selectedShopDetails.shop?.category || "-"}
                </Typography>
                <Typography variant="body2" sx={{ color: "#475569" }}>
                  Address: {selectedShopDetails.shop?.address || "-"}
                </Typography>
                <Typography variant="body2" sx={{ color: "#475569" }}>
                  Location: {selectedShopDetails.shop?.latitude ?? "-"}, {selectedShopDetails.shop?.longitude ?? "-"}
                </Typography>
                <Typography variant="body2" sx={{ color: "#475569" }}>
                  Approval: {selectedShopDetails.shop?.approved ? "Approved" : "Pending"}
                </Typography>
              </Paper>

              <Grid2 container spacing={2}>
                <Grid2 size={{ xs: 12, md: 4 }}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                      <PaymentsRoundedIcon sx={{ color: "#14b8a6" }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Sales</Typography>
                    </Stack>
                    <Typography variant="body2">Total Orders: {selectedShopDetails.sales_summary?.total_orders ?? 0}</Typography>
                    <Typography variant="body2">Gross Sales: ₹{(selectedShopDetails.sales_summary?.gross_sales ?? 0).toFixed(2)}</Typography>
                    <Typography variant="body2">Delivered Sales: ₹{(selectedShopDetails.sales_summary?.delivered_sales ?? 0).toFixed(2)}</Typography>
                  </Paper>
                </Grid2>
                <Grid2 size={{ xs: 12, md: 4 }}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                      <InventoryRoundedIcon sx={{ color: "#f59e0b" }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Catalog</Typography>
                    </Stack>
                    <Typography variant="body2">Products: {selectedShopDetails.catalog_summary?.count ?? 0}</Typography>
                    <Typography variant="body2">In Stock: {selectedShopDetails.catalog_summary?.in_stock ?? 0}</Typography>
                    <Typography variant="body2">Out Of Stock: {selectedShopDetails.catalog_summary?.out_of_stock ?? 0}</Typography>
                    <Typography variant="body2">Low Stock: {selectedShopDetails.catalog_summary?.low_stock ?? 0}</Typography>
                  </Paper>
                </Grid2>
                <Grid2 size={{ xs: 12, md: 4 }}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                      <ReceiptLongRoundedIcon sx={{ color: "#a78bfa" }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Order Status</Typography>
                    </Stack>
                    <Typography variant="body2">Placed: {selectedShopDetails.sales_summary?.status_breakdown?.placed ?? 0}</Typography>
                    <Typography variant="body2">Accepted: {selectedShopDetails.sales_summary?.status_breakdown?.accepted ?? 0}</Typography>
                    <Typography variant="body2">Preparing: {selectedShopDetails.sales_summary?.status_breakdown?.preparing ?? 0}</Typography>
                    <Typography variant="body2">Ready: {selectedShopDetails.sales_summary?.status_breakdown?.ready ?? 0}</Typography>
                    <Typography variant="body2">Delivered: {selectedShopDetails.sales_summary?.status_breakdown?.delivered ?? 0}</Typography>
                    <Typography variant="body2">Rejected: {selectedShopDetails.sales_summary?.status_breakdown?.rejected ?? 0}</Typography>
                  </Paper>
                </Grid2>
              </Grid2>

              <Divider />

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>Catalog Items</Typography>
                <Grid2 container spacing={1.5}>
                  {(selectedShopDetails.products || []).slice(0, 24).map((item) => (
                    <Grid2 key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
                      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{item.name}</Typography>
                        <Typography variant="body2" sx={{ color: "#475569" }}>{item.category}</Typography>
                        <Typography variant="body2" sx={{ color: "#14b8a6", fontWeight: 700 }}>₹{item.price}</Typography>
                        <Typography variant="caption" sx={{ color: Number(item.stock) > 0 ? "#16a34a" : "#dc2626" }}>
                          Stock: {item.stock}
                        </Typography>
                      </Paper>
                    </Grid2>
                  ))}
                  {(selectedShopDetails.products || []).length === 0 && (
                    <Grid2 size={12}>
                      <Alert severity="info" sx={{ borderRadius: 2 }}>No products found for this shop.</Alert>
                    </Grid2>
                  )}
                </Grid2>
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>Recent Orders</Typography>
                <Grid2 container spacing={1.5}>
                  {(selectedShopDetails.recent_orders || []).map((order) => (
                    <Grid2 key={order.id} size={{ xs: 12, md: 6 }}>
                      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                          Order #{order.id?.slice(-8)}
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#475569" }}>Status: {order.status}</Typography>
                        <Typography variant="body2" sx={{ color: "#475569" }}>Amount: ₹{Number(order.total_amount || 0).toFixed(2)}</Typography>
                        <Typography variant="body2" sx={{ color: "#475569" }}>Items: {order.items_count}</Typography>
                        <Typography variant="body2" sx={{ color: "#475569" }}>Payment: {order.payment_mode || "-"} ({order.payment_status || "-"})</Typography>
                      </Paper>
                    </Grid2>
                  ))}
                  {(selectedShopDetails.recent_orders || []).length === 0 && (
                    <Grid2 size={12}>
                      <Alert severity="info" sx={{ borderRadius: 2 }}>No orders found for this shop.</Alert>
                    </Grid2>
                  )}
                </Grid2>
              </Box>
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </Stack>
  );
}
