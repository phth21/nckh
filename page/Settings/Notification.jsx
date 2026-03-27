import React, { useState } from "react";
import { Bell, Clock, X } from "lucide-react";
import { useNotification } from "../../page/Settings/NotiContext";

export const Notification = () => {
  const { notifications, markAsRead } = useNotification();
  const [selectedNoti, setSelectedNoti] = useState(null);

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
              <div className="bg-white p-6 rounded-2xl max-w-md w-full">
                  <h3 className="font-bold text-lg">{selectedNoti.title}</h3>
                  <p className="mt-2 text-slate-600">{selectedNoti.message}</p>
                  <button 
                    className="mt-4 w-full bg-blue-600 text-white py-2 rounded-xl"
                    onClick={() => setSelectedNoti(null)}
                  >Đóng</button>
              </div>
          </div>
      )}
    </div>
  );
};