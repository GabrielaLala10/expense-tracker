import { TbSearch } from "react-icons/tb";
import React from "react";

const SearchInput = ({
  id,
  onKeyUp,
  placeholder,
  extraClasses = "",
  backgroundColor = "bg-white/10",
  borderColor = "border-white/20",
  textColor = "text-white",
  placeholderColor = "placeholder-white/70",
  iconColor = "text-white/70",
  focusBorderColor = "focus:border-white/40",
  focusShadow = "focus:shadow-sm",
  height = "h-[1.9rem] lg:h-9",
  borderRadius = "rounded-lg",
  fontSize = "text-sm",
  paddingLeft = "pl-3",
  paddingRight = "pr-8",
}) => {
  return (
    <div className="relative">
      <input
        id={id}
        className={`
          ${extraClasses} 
          ${backgroundColor} 
          ${borderColor} 
          ${textColor} 
          ${placeholderColor} 
          ${focusBorderColor} 
          ${focusShadow}
          ${height} 
          ${borderRadius} 
          ${fontSize} 
          ${paddingLeft} 
          ${paddingRight}
          border backdrop-blur transition duration-300 focus:outline-none w-full
        `
          .trim()
          .replace(/\s+/g, " ")}
        placeholder={placeholder || "Search..."}
        onKeyUp={(e) => (onKeyUp ? onKeyUp(e.currentTarget.value) : null)}
      />
      <div className={`absolute top-0 h-full right-3 flex justify-center items-center ${iconColor}`}>
        <TbSearch />
      </div>
    </div>
  );
};

export default SearchInput;
