import { Box, Paper, Typography } from "@mui/material";

export default function StatCard({ title, value, subtitle, icon, danger = false }) {
  return (
    <Paper elevation={0} sx={{ p: 2.5, border: "1px solid #E6EBF0", height: "100%" }}>
      <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
        <Box sx={{
          width: 52, height: 52, borderRadius: 3, display: "grid", placeItems: "center",
          bgcolor: danger ? "#FCE8EB" : "primary.light",
          color: danger ? "error.main" : "primary.main"
        }}>
          {icon}
        </Box>
        <Box>
          <Typography color="text.secondary" variant="body2">{title}</Typography>
          <Typography variant="h4">{value}</Typography>
          <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
        </Box>
      </Box>
    </Paper>
  );
}
