// src/components/ui/Input.jsx
import React from "react";

export const Input = React.forwardRef((props, ref) => {
  const { label, className = "", ...rest } = props;

  return (
    <div className="relative">
      <input
        ref={ref}
        {...rest}
        className={`peer w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20
          focus:outline-none focus:ring-2 focus:ring-teal-400 placeholder-transparent
          text-white ${className}`}
        placeholder={label}
      />
      <label
        className={`absolute left-4 top-3 text-sm text-gray-400 transition-all
          peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base
          peer-focus:top-0 peer-focus:text-teal-300 peer-focus:text-xs`}
      >
        {label}
      </label>
    </div>
  );
});
Input.displayName = "Input";