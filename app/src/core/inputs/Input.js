import React from "react";

const Input = ({
  id,
  label = "",
  placeholder,
  error,
  value,
  className,
  disabled,
  height = "h-12",
  extraClasses = "text-sm",
  required = false,
  i,
  roundness = "rounded-xl",
  textColor = "text-white",
  backgroundColor = "bg-white/10",
  borderColor = "border-white/20",
  focusRingColor = "focus:ring-white/30",
  focusBorderColor = "focus:border-white/40",
  focusBackgroundColor = "focus:bg-white/15",
  hoverBackgroundColor = "hover:bg-white/15",
  hoverBorderColor = "hover:border-white/30",
  placeholderColor = "placeholder-white/50",
  labelColor = "text-white/80",
  labelFocusColor = "group-focus-within:text-white",
  fontSize = "text-sm",
  fontWeight = "font-medium",
  padding = "px-4 py-3",
  shadow = "shadow-lg",
  backdropBlur = "backdrop-blur-xl",
  ...props
}) => {
  return (
    <div className="group">
      <div className="focus-within:text-white/90">
        {label && (
          <div className={`${extraClasses} ${fontWeight} flex items-center mb-1`}>
            <label htmlFor={id} className={`${labelColor} ${labelFocusColor} transition-colors`}>
              {i && <span className="mr-2">{i}</span>}
              {label}
              {required && <span className="text-red-400 ml-1">*</span>}
            </label>
          </div>
        )}
        <input
          id={id}
          disabled={disabled}
          value={value ?? ""}
          className={`
            ${height} appearance-none relative block w-full ${padding}
            ${backdropBlur} ${backgroundColor} border ${borderColor}
            ${shadow} ${placeholderColor} ${roundness}
            ${textColor} focus:outline-none focus:ring-2 ${focusRingColor}
            ${focusBorderColor} ${focusBackgroundColor}
            transition-all duration-300 ${fontSize}
            ${hoverBackgroundColor} ${hoverBorderColor}
            ${error ? "border-red-400/60 focus:ring-red-400/30" : ""}
            ${disabled ? "opacity-50 cursor-not-allowed" : ""}
            ${className}
          `}
          placeholder={placeholder}
          {...props}
        />
      </div>
      {error && (
        <div className="text-xs text-red-300 pt-2 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
};

export default Input;
