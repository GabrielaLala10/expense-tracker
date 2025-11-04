import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AiOutlineLogout } from "react-icons/ai";
import { FiChevronDown, FiUser } from "react-icons/fi";
import { setUser } from "../../../redux/auth/actions";
import api from "../../../services/api";
import { showError, showSuccess } from "../../../utils";

const DropdownMenuItem = ({ icon, text, onClick, variant = "default", disabled = false, to }) => {
  const baseClasses = "flex items-center gap-3 px-4 py-3 text-sm transition-colors duration-150 border-l-4 border-transparent";

  const variantClasses = {
    default: "text-gray-700 hover:bg-gray-50 hover:border-primary",
    danger: "text-red-600 hover:bg-red-50 hover:border-red-400",
  };

  const content = (
    <>
      {icon}
      <span>{text}</span>
    </>
  );

  const className = `${baseClasses} ${variantClasses[variant]} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`;

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button onClick={onClick} disabled={disabled} className={`w-full text-left ${className}`}>
      {content}
    </button>
  );
};

const UserDropdown = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.Auth.user);
  const dropdownRef = useRef(null);

  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await api.post(`/user/logout`);
      dispatch(setUser(null));
      showSuccess("Logged out successfully!");
      setIsDropdownOpen(false);
    } catch (error) {
      showError("Failed to logout");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user?.name || user?.email || "User";
  const truncatedName = displayName.length > 12 ? `${displayName.slice(0, 12)}...` : displayName;

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={toggleDropdown}
        disabled={isLoading}
        className={`flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-all duration-200 ${
          isLoading ? "opacity-50 cursor-not-allowed" : ""
        }`}>
        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
          <FiUser size={14} className="text-primary" />
        </div>
        <span className="truncate max-w-32">{truncatedName}</span>
        <FiChevronDown className={`transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`} size={16} />
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-50 animate-in fade-in-0 zoom-in-95 duration-200">
          <DropdownMenuItem icon={<AiOutlineLogout size={14} />} text={isLoading ? "Logging out..." : "Logout"} onClick={handleLogout} variant="danger" disabled={isLoading} />
        </div>
      )}
    </div>
  );
};

export default UserDropdown;
