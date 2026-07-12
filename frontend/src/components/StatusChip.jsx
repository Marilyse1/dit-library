import { Chip } from "@mui/material";

export default function StatusChip({ status }) {
  const normalized = String(status || "").toUpperCase();
  const color =
    normalized === "RETURNED" || normalized === "ACTIVE"
      ? "success"
      : normalized === "OVERDUE" || normalized === "INACTIVE"
      ? "error"
      : "primary";

  return <Chip label={normalized} color={color} size="small" variant="outlined" />;
}
