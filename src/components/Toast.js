import React, { useState, useEffect } from "react";
import { CheckCircle, AlertCircle, XCircle, Info, X } from "lucide-react";

const Toast = ({
  type = "info",
  message,
  duration = 5000,
  onClose,
  isVisible = true,
}) => {
  const [show, setShow] = useState(isVisible);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(() => onClose?.(), 300); // Wait for animation
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const handleClose = () => {
    setShow(false);
    setTimeout(() => onClose?.(), 300);
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5 text-success-600" />;
      case "error":
        return <XCircle className="w-5 h-5 text-danger-600" />;
      case "warning":
        return <AlertCircle className="w-5 h-5 text-warning-600" />;
      default:
        return <Info className="w-5 h-5 text-primary-600" />;
    }
  };

  const getStyles = () => {
    switch (type) {
      case "success":
        return "bg-success-50 border-success-200 text-success-800";
      case "error":
        return "bg-danger-50 border-danger-200 text-danger-800";
      case "warning":
        return "bg-warning-50 border-warning-200 text-warning-800";
      default:
        return "bg-primary-50 border-primary-200 text-primary-800";
    }
  };

  if (!show) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-50 max-w-sm w-full transform transition-all duration-300 ${
        show ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
    >
      <div className={`border rounded-lg p-4 shadow-lg ${getStyles()}`}>
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">{getIcon()}</div>
          <div className="flex-1">
            <p className="text-sm font-medium">{message}</p>
          </div>
          <button
            onClick={handleClose}
            className="flex-shrink-0 ml-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toast;
