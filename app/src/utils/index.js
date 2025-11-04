import React from "react";
import toast from "react-hot-toast";
import { HiCheckCircle, HiXCircle } from "react-icons/hi";

export const showSuccess = (message = "Success", timeout = 3000) => {
  toast(message, {
    iconTheme: undefined,
    id: "success-toast",
    position: "top-center",
    icon: <HiCheckCircle className="text-green-400 h-6 w-6 drop-shadow-lg" />,
    className:
      "w-full rounded-md text-sm font-semibold transition-all duration-150 flex flex-row justify-between items-center bg-green-900/40 border border-green-400/20 text-white shadow-lg",
    duration: timeout,
    style: {
      background: "rgba(16, 185, 129, 0.2)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      color: "white",
      zIndex: 9999,
      boxShadow: `
        0 25px 50px -12px rgba(16, 185, 129, 0.25),
        0 0 0 1px rgba(16, 185, 129, 0.15),
        inset 0 1px 0 rgba(255, 255, 255, 0.1)
      `,
    },
  });
};

export const showError = (error, timeout = 3000) => {
  toast(error, {
    id: "error-toast",
    position: "top-center",
    icon: <HiXCircle className="text-red-400 h-6 w-6 drop-shadow-lg" />,
    className:
      "w-full rounded-md text-sm font-semibold transition-all duration-150 flex flex-row justify-between items-center bg-red-900/40 border border-red-400/20 text-white shadow-lg",
    duration: timeout,
    style: {
      background: "rgba(239, 68, 68, 0.2)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      color: "white",
      zIndex: 9999,
      boxShadow: `
        0 25px 50px -12px rgba(239, 68, 68, 0.25),
        0 0 0 1px rgba(239, 68, 68, 0.15),
        inset 0 1px 0 rgba(255, 255, 255, 0.1)
      `,
    },
  });
};

export const formatAmount = (amount) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount || 0);
};

export const dateTimeFormatter = (date) => {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};
