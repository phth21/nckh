import React, { useState } from "react";
import { Bell, Clock, X } from "lucide-react";
import { useNotification } from "../../page/Settings/NotiContext";

export const Notification = () => {
  const { notifications, markAsRead } = useNotification();
  const [selectedNoti, setSelectedNoti] = useState(null);
  // alert("nay la phai load noti chu");
  return (
    <div className="flex flex-col max-h-[500px] overflow-y-auto">
      {notifications.length === 0 && (
        <p className="p-8 text-center text-slate-400">Không có thông báo nào.</p>
      )}

      {notifications.map((n, index) => (
        <div
          key={n.id || index}
          className={`p-4 border-b cursor-pointer transition-all ${
            !n.isRead ? "bg-blue-50/60" : "bg-white"
          }`}
          onClick={() => {
            if (!n.isRead) markAsRead(n.id);
            setSelectedNoti(n);
          }}
        >
          <div className="flex gap-3">
            <Bell size={16} className={!n.isRead ? "text-blue-600" : "text-slate-400"} />
            <div className="flex-1">
              <p className={`text-sm ${!n.isRead ? "font-bold" : "text-slate-500"}`}>
                {n.title}
              </p>
              <p className="text-xs text-slate-600 line-clamp-1">{n.message}</p>
            </div>
          </div>
        </div>
      ))}

     {selectedNoti && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40">
        
        <div className="bg-white w-[420px] max-h-[420px] rounded-2xl shadow-xl flex flex-col">
          
          
          <div className="flex items-center gap-3 p-4 border-b">
            <div className="bg-blue-100 text-blue-600 p-2 rounded-full">
              <Bell size={16} />
            </div>

            <h3 className="font-semibold text-lg line-clamp-1">
              {selectedNoti.title}
            </h3>
          </div>

       
          <div className="flex-1 overflow-y-auto p-4 text-slate-600 leading-relaxed">
            {selectedNoti.message}
          </div>

         
          <div className="p-4 border-t">
            <button
              onClick={() => setSelectedNoti(null)}
              className="w-full bg-blue-600 hover:bg-blue-700 transition text-white py-2 rounded-xl font-medium"
            >
              Đóng
            </button>
          </div>

        </div>
      </div>
        )}
    </div>
  );
};