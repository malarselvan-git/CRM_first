import React, { useEffect, useState } from "react";
import {
  Home,
  Users,
  FolderGit2,
  MessageCircle,
  LogOut,
  Menu
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { logoutUser } from "../api/apicall";

const Sidebar = ({ isExpanded, setIsExpanded, sidebarWidth }) => {
  const navigate = useNavigate();
  const location = useLocation();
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

  const menuItems = [
    { name: "Dashboard", icon: Home, path: "/dashboard" },
    { name: "Teams", icon: Users, path: "/teams" },
    { name: "Projects", icon: FolderGit2, path: "/project" },
    { name: "Members", icon: MessageCircle, path: "/membersadd" }
  ];

  const handleLogout = async () => {
    try {
      await logoutUser();
      localStorage.clear();
      navigate("/login");
    } catch (err) {
      console.error("Logout Failed", err);
    }
  };

  return (
    <div
      className="fixed inset-y-0 left-0 z-30 flex flex-col transition-all duration-300"
      style={{
        width: sidebarWidth,
        backgroundColor: "#1F2A44"
      }}
    >
      <div className="flex items-center h-[71px] px-2 border-b border-[#2F3A5F]">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1.5 rounded-md hover:bg-[#2B3655]"
        >
          <Menu className="w-4 h-4 text-white" />
        </button>

        {isExpanded && (
          <span className="ml-2 text-base font-semibold text-white">
            CRM Pro
          </span>
        )}
      </div>

      <nav className="flex-1 mt-4 px-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`flex items-center w-full px-2 py-2 mb-1 rounded-md transition-all text-left text-sm
                ${
                  isActive
                    ? "bg-[#7C2347] text-white"
                    : "text-[#B8C1D1] hover:bg-[#2B3655] hover:text-white"
                }
              `}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {isExpanded && <span className="ml-2">{item.name}</span>}
            </button>
          );
        })}
      </nav>

      {user && (
        <div className="px-2 py-3 border-t border-[#2F3A5F]">
          <div className="flex items-center gap-3">
            {user.profile && user.profile.startsWith("http") ? (

              <img
                src={user.profile}
                alt="Profile"
                className="w-9 h-9 rounded-full border-2 border-[#7C2347]"
                loading="lazy"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#7C2347] text-white flex items-center justify-center text-xs font-bold">
                {getInitials(user.firstName, user.lastName)}
              </div>
            )}

            {isExpanded && (
              <div className="leading-tight overflow-hidden">
                <p className="text-sm text-white font-medium truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-[#B8C1D1] truncate">
                  {user.email}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= LOGOUT ================= */}
      <div className="border-t border-[#2F3A5F] p-1.5">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-2 py-2 rounded-md text-sm text-[#F87171] hover:bg-[#2B3655] transition-all"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {isExpanded && <span className="ml-2">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
