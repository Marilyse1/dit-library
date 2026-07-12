import { Box, Typography } from "@mui/material";

export default function PageTitle({ title, subtitle, children }) {
  return (
    <Box className="page-header">
      <Box>
        <Typography variant="h5">{title}</Typography>
        {subtitle && <Typography color="text.secondary" variant="body2">{subtitle}</Typography>}
      </Box>
      <Box className="page-actions">{children}</Box>
    </Box>
  );
}
