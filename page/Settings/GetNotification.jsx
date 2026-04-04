import React, { useEffect, useState, useCallback } from 'react';
import DynamicTable from '../../components/dynamicTable';
import AddNoti from './AddNoti';
import * as noti from "../../services/hubServices";
import { Search, Plus, X } from 'lucide-react';
import toast from "react-hot-toast";
const SendNoti = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNoti, setSelectedNoti] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [size] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword);
      setPage(1);
    }, 600);
    return () => clearTimeout(timer);
  }, [keyword]);

  const fetchNoti = useCallback(async () => {
    try {
      setLoading(true);
      const res = await noti.getAll(page, size, debouncedKeyword);
      console.log(res);
      const content = res?.data?.items || res?.data || [];
      const total = res?.data?.pageTotal || 1;
      setData(Array.isArray(content) ? content : []);
      setTotalPages(total);
    } catch (err) {
      console.error("Lỗi khi load thông báo:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [page, size, debouncedKeyword]);

  useEffect(() => {
    fetchNoti();
  }, [fetchNoti]);

  const truncateText = (text, limit = 10) => {
    if (!text) return "---";
    const words = text.split(' ');
    if (words.length <= limit) return text;
    return words.slice(0, limit).join(' ') + '...';
  };

  const columns = [
    {
      header: "Tiêu đề",
     render: (row) => {
        const msg = row.title;
        return (
          <div
            onClick={() => setSelectedNoti(row)}
            className="cursor-pointer hover:text-blue-500 transition-colors"
            title={msg}
          >
            <span className="text-slate-600 text-sm overflow-hidden text-ellipsis whitespace-nowrap block max-w-[250px]">
              {truncateText(msg, 10)}
            </span>
          </div>
        );
      },
    },
    {
      header: "Nội dung",
      render: (row) => {
        const msg = row.message || row.content || "";
        return (
          <div
            onClick={() => setSelectedNoti(row)}
            className="cursor-pointer hover:text-blue-500 transition-colors"
            title={msg}
          >
            <span className="text-slate-600 text-sm overflow-hidden text-ellipsis whitespace-nowrap block max-w-[250px]">
              {truncateText(msg, 10)}
            </span>
          </div>
        );
      },
    },
    {
      header: "Thời gian",
      render: (row) => {
        const dateStr = row.createAt || row.createdAt;
        if (!dateStr) return "---";
        try {
          const cleanDate = dateStr.split('.')[0]; 
          const date = new Date(cleanDate);
          const d = String(date.getDate()).padStart(2, '0');
          const m = String(date.getMonth() + 1).padStart(2, '0');
          const y = date.getFullYear();
          return <span className="text-slate-500 text-xs font-semibold">{`${d}-${m}-${y}`}</span>;
        } catch {
          return <span className="text-red-400 text-xs">Lỗi ngày</span>;
        }
      },
    },

    {
      header: "Người nhận",
      render: (row) => {
        const msg = row.userId || row.content || "";
        return (
          <div
            onClick={() => setSelectedNoti(row)}
            className="cursor-pointer hover:text-blue-500 transition-colors"
            title={msg}
          >
            <span className="text-slate-600 text-sm overflow-hidden text-ellipsis whitespace-nowrap block max-w-[250px]">
              {truncateText(msg, 10)}
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <h3 className="text-lg font-bold text-blue-900 uppercase">Quản lý thông báo</h3>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative group flex-1 sm:flex-none">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search size={16} />
            </span>
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              type="text"
              placeholder="Tìm kiếm..."
              className="w-full sm:w-64 bg-slate-50 border border-slate-200 text-sm rounded-xl py-2 pl-10 pr-4 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
          
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 px-4 rounded-xl shadow-sm active:scale-95 transition-transform"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Thêm mới</span>
          </button>
        </div>
      </div>

      <div className="min-h-[400px]">
        <DynamicTable
          columns={columns}
          data={data}
          loading={loading}
          currentPage={page}
          
              pageSize={size}
          totalPages={totalPages}
          onPageChange={(p) => setPage(p)}
        />
      </div>

      {isModalOpen && (
        <AddNoti 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={() => {
            setIsModalOpen(false);
            fetchNoti(); 
          }}
        />
      )}

      {selectedNoti && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h4 className="font-bold text-blue-900 uppercase">Chi tiết thông báo</h4>
              <button onClick={() => setSelectedNoti(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tiêu đề</label>
                <p className="text-slate-800 font-medium text-base">{selectedNoti.title}</p>
              </div>
              <hr className="border-slate-50" />
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nội dung</label>
                <div className="max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  <p className="text-slate-600 leading-relaxed whitespace-pre-wrap break-words text-base">
                    {selectedNoti.message || selectedNoti.content}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 flex justify-end">
              <button 
                onClick={() => setSelectedNoti(null)}
                className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold transition-colors"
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

export default SendNoti;