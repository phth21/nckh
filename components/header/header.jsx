import React, { useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { Notification } from "../../page/Settings/Notification";

const Header = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const token = localStorage.getItem("accessToken");
  const isLoggedIn = !!token;
  let name = "User";

  if (token) {
    try {
      const decoded = jwtDecode(token);
      name = decoded.name || decoded.unique_name || "User";
    } catch {
      localStorage.clear();
      navigate("/login");
    }
  }

  return (
    <header className={`fixed top-0 right-0 h-16 flex items-center justify-between px-8 bg-white border-b border-gray-100 shadow-sm transition-all duration-300 z-50 ${isLoggedIn ? 'left-64' : 'left-0'}`}>
      <div className="flex items-center">
        {!isLoggedIn && <div className="text-xl font-bold text-gray-800 tracking-tight cursor-pointer mr-4">VCertificate</div>}
      </div>

      <div className="flex items-center gap-6">
        {isLoggedIn && (
          <div className="flex items-center gap-5">
            
            <div className="relative"> 
              <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`relative p-2 rounded-full transition-all ${isOpen ? 'bg-blue-100 text-blue-600' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                <Bell size={22} />
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              </button>

              {isOpen && (
              <>
                <div className="fixed inset-0 z-[60]" onClick={() => setIsOpen(false)}></div>
                
                <div className="absolute right-[-10px] mt-3 w-[380px] bg-white rounded-xl shadow-[0_12px_28px_0_rgba(0,0,0,0.2)] z-[70] border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="absolute top-[-8px] right-[18px] w-4 h-4 bg-white border-t border-l border-gray-200 rotate-45"></div>

                  <div className="p-4 border-b border-slate-100 bg-white sticky top-0 z-10">
                    <h3 className="text-xl font-bold text-black">Thông báo</h3>
                  </div>

                  <div className="max-h-[500px] overflow-y-auto">
                    <Notification token={token} onClose={() => setIsOpen(false)} />
                  </div>

                  <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                    <button className="text-sm font-bold text-blue-600 hover:underline">
                      Xem tất cả
                    </button>
                  </div>
                </div>
              </>
            )}
            </div>

            <div className="h-6 w-[1px] bg-gray-200"></div>

            <div className="flex items-center gap-3 cursor-pointer group">
              <img src="https://i.pravatar.cc/150?u=arttemplate" alt="Avatar" className="w-9 h-9 rounded-full object-cover border border-gray-200" />
              <span className="text-sm font-semibold text-gray-700">{name}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;