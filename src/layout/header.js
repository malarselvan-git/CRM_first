// Updated Header.jsx - Add hamburger menu (three lines) to toggle sidebar
import React, { useEffect, useState } from "react";
import { Menu } from 'lucide-react';
import { logoutUser } from "../api/apicall";
import { useNavigate } from "react-router-dom";

const Header = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("userData");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const getInitials = (firstName, lastName) => {
    const f = firstName?.charAt(0)?.toUpperCase() || "";
    const l = lastName?.charAt(0)?.toUpperCase() || "";
    return f + l;
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side - Hamburger + Title */}
        <div className="flex items-center space-x-4">
          
        </div>

        {/* Right side - User info (no logout button here) */}
        {user && (
          <div className="flex items-center space-x-3">
            {user.profile ? (
              <img
                src={user.profile}
                alt="User Profile"
                className="w-10 h-10 rounded-full border-2 border-blue-500"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold border-2 border-blue-500">
                {getInitials(user.firstName, user.lastName)}
              </div>
            )}

            <div className="hidden sm:block">
              <p className="text-sm font-medium text-gray-800">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;