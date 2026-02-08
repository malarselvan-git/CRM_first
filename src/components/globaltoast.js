import React, { createContext, useContext, useState } from "react";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import InfoIcon from "@mui/icons-material/Info";
import WarningIcon from "@mui/icons-material/Warning";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success", // success | error | warning | info
  });

  const showToast = (message, severity = "success") => {
    setToast({
      open: true,
      message,
      severity,
    });
  };

  // Shortcuts
  const showSuccess = (msg) => showToast(msg, "success");
  const showError = (msg) => showToast(msg, "error");
  const showWarning = (msg) => showToast(msg, "warning");
  const showInfo = (msg) => showToast(msg, "info");

  const closeToast = (event, reason) => {
    if (reason === "clickaway") return;
    setToast({ ...toast, open: false });
  };

  // Icon selector
  const getIcon = () => {
    switch (toast.severity) {
      case "success":
        return <CheckCircleIcon fontSize="small" />;
      case "error":
        return <ErrorIcon fontSize="small" />;
      case "warning":
        return <WarningIcon fontSize="small" />;
      case "info":
        return <InfoIcon fontSize="small" />;
      default:
        return null;
    }
  };

  return (
    <ToastContext.Provider value={{ showSuccess, showError, showWarning, showInfo, showToast }}>
      {children}

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={closeToast}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        ContentProps={{
          sx: { background: "transparent", boxShadow: "none" }
        }}
      >
        <MuiAlert
          icon={getIcon()}
          elevation={12}
          variant="filled"
          onClose={closeToast}
          severity={toast.severity}
          sx={{
            minWidth: 280,
            maxWidth: 420,
            borderRadius: 3,
            fontSize: "0.95rem",
            fontWeight: 500,
            py: 1.5,
            px: 2,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            backdropFilter: "blur(10px)",
            "& .MuiAlert-icon": {
              opacity: 1,
              fontSize: "22px",
            },
            "& .MuiAlert-message": {
              py: 0.5,
            },
          }}
        >
          {toast.message}
        </MuiAlert>
      </Snackbar>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
};