import React, { useState } from 'react';
import { X, Send } from 'lucide-react';
import * as noti from "../../services/hubServices";

const AddNoti = ({ isOpen, onClose }) => {
  const [title, setTitle] = useState('');
  const [message, setMess] = useState('');

  if (!isOpen) return null;

  const HandleAdd = async () => {
    alert("goi den ");
    await noti.all(title, message);
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-lg rounded-[24px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <h2 className="text-base font-bold text-blue-900 uppercase tracking-tight">Tạo thông báo</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-slate-500 uppercase ml-1">Tiêu đề</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nhập tiêu đề..."
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 transition-all text-xs"
            />
          </div>

         <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-slate-500 uppercase ml-1">
              Người nhận
            </label>
            <div className="relative">
              <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl shadow-sm text-xs text-slate-700 cursor-pointer hover:border-blue-400 transition-colors flex justify-between items-center">
                All Students
                <svg
                  className="w-3 h-3 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-slate-500 uppercase ml-1">Nội dung</label>
            <textarea 
              rows="3"
              value={message}
              onChange={(e) => setMess(e.target.value)}
              placeholder="Nội dung thông báo..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 transition-all text-xs resize-none"
            ></textarea>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            Hủy
          </button>
          <button 
            onClick={HandleAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-xs font-bold shadow-md shadow-blue-100 transition-all active:scale-95"
          >
            <Send size={14} />
            Gửi ngay
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddNoti;