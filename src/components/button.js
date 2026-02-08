// src/components/ui/Button.jsx
import React from "react";

export const Button = ({
  children,
  loading,
  disabled,
  className = "",
  ...rest
}) => (
  <button
    disabled={loading || disabled}
    className={`relative w-full py-3.5 rounded-xl font-semibold text-sm tracking-wide
      transition-all flex items-center justify-center
      ${loading || disabled ? "bg-teal-600/70 cursor-not-allowed" : "bg-teal-500 hover:bg-teal-400"}
      ${className}`}
    {...rest}
  >
    {loading ? (
      <>
        <svg
          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8z"
          />
        </svg>
        Processing…
      </>
    ) : (
      children
    )}
  </button>
);