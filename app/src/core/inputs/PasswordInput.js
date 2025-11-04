import React, { useState } from "react";
import { PiEye, PiEyeClosed } from "react-icons/pi";

const PasswordInput = ({ id, label, error, containerClass, extraClasses = "text-sm", required = false, height = "h-12", i, ...props }) => {
  const [show, setShow] = useState(false);

  const toggleVisibility = () => setShow((prevState) => !prevState);

  return (
    <div className={`group ${containerClass}`}>
      <div className="focus-within:text-white/90">
        {label && (
          <div className={`${extraClasses} font-medium flex items-center mb-1`}>
            <label htmlFor={id} className="text-white/80 group-focus-within:text-white transition-colors flex items-center">
              {i}
              {label}
              {required && <span className="text-red-400 ml-1">*</span>}
            </label>
          </div>
        )}
        <div className="relative">
          <input
            id={id}
            type={show ? "text" : "password"}
            className={`
              ${height} appearance-none relative block w-full px-4 py-3 pr-12
              backdrop-blur-xl bg-white/10 border border-white/20 
              shadow-lg placeholder-white/50 rounded-xl 
              text-white focus:outline-none focus:ring-2 focus:ring-white/30 
              focus:border-white/40 focus:bg-white/15 
              transition-all duration-300 text-sm
              hover:bg-white/15 hover:border-white/30
              ${error ? "border-red-400/60 focus:ring-red-400/30" : ""}
            `}
            {...props}
          />
          <button
            type="button"
            onClick={toggleVisibility}
            className="absolute top-0 h-full right-4 flex justify-center items-center cursor-pointer hover:scale-110 transition-transform"
            tabIndex={-1}>
            {show ? (
              <PiEye size={20} className="text-white/60 hover:text-white transition-colors" />
            ) : (
              <PiEyeClosed size={20} className="text-white/60 hover:text-white transition-colors" />
            )}
          </button>
        </div>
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

export default PasswordInput;
