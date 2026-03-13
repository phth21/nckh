import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";

// Fake component hoặc import component của bạn vào đây
const Notification = () => (
  <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 shadow-xl rounded-2xl p-4 z-50 text-black">
    <h3 className="font-bold border-b pb-2 mb-2">Thông báo</h3>
    <p className="text-sm text-gray-500">Bạn có thông báo mới!</p>
  </div>
);

const Header = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false); // State để mở cái chuông
  const token = localStorage.getItem("accessToken");
  const isLoggedIn = !!token;
  let name = "User";

  if (token) {
    try {
      const decoded = jwtDecode(token);
      name = decoded.name || decoded.unique_name || decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] || "User";
    } catch {
      localStorage.clear();
      navigate("/login");
    }
  }

  return (
    <header 
      className={`fixed top-0 right-0 h-16 flex items-center justify-between px-8 bg-white border-b border-gray-100 shadow-sm transition-all duration-300 z-10
        ${isLoggedIn ? 'left-64' : 'left-0'}`} 
    >
      <div className="flex items-center">
        {!isLoggedIn ? (
          <div className="text-xl font-bold text-gray-800 tracking-tight cursor-pointer mr-4">
            VCertificate
          </div>
        ) : (
          <span className="text-gray-500 text-sm font-medium"></span>
        )}
      </div>

      <div className="flex items-center gap-6">
        {isLoggedIn && (
          <div className="flex items-center gap-5">
            <div className="relative"> 
              {/* Nút bấm chuông */}
              <button 
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
              >
                <Bell size={20} />
                <span className="absolute top-1 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>

              {/* Modal Dropdown */}
              {isOpen && (
                <>
                  {/* Bấm ra ngoài để đóng */}
                  <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
                  <div className="relative z-50">
                    <Notification />
                  </div>
                </>
              )}
            </div>

            <div className="h-6 w-[1px] bg-gray-200 mx-1"></div>

            <div className="flex items-center gap-3 cursor-pointer group">
              <img 
                src="https://i.pravatar.cc/150?u=arttemplate" 
                alt="Avatar" 
                className="w-10 h-10 rounded-full object-cover border-2 border-transparent group-hover:border-orange-400 transition-all"
              />
              <span className="text-sm font-semibold text-gray-700 group-hover:text-black">
                {name}
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;