import React from "react";
import { FaSpinner } from "react-icons/fa";

const DefaultButton = ({
  label,
  disabled,
  onClick,
  bgColor,
  bgColorHover,
  textColor,
  size = "md",
  width = "flex w-full",
  border = "border-white/20",
  loading = false,
  ...props
}) => {
  let sizingClasses = "py-4 px-6 text-sm";

  if (size === "xs") {
    sizingClasses = "py-1 px-2 text-xs";
  } else if (size === "sm") {
    sizingClasses = "py-2 px-3 text-xs";
  } else if (size === "md") {
    sizingClasses = "py-2 px-3 text-sm";
  }

  const isDisabled = disabled || loading;

  const className = `group relative ${width} justify-center border ${border} font-medium rounded-md ${textColor || "text-white"} ${sizingClasses} 
  ${isDisabled ? "bg-gray-400 cursor-not-allowed" : bgColor || "bg-white/10"}  ${isDisabled ? "" : bgColorHover || "hover:bg-white/30"} focus:outline-none transition duration-300`;

  return (
    <button onClick={onClick} className={className} disabled={isDisabled} {...props}>
      <div className="flex items-center justify-center gap-2">
        {loading && <FaSpinner className="animate-spin" />}
        <span>{label}</span>
      </div>
    </button>
  );
};

export default DefaultButton;
