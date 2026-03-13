import React, { useState, useEffect, useCallback } from "react";
import DynamicTable from "../../components/dynamicTable";
import { getAll } from "../../services/reuqestServices"; 
import {update} from "../../services/certificateServices";
import { Filter, Search, Trash2, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { useSearchParams } from "react-router-dom";

const Submitted = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(5); // Tăng size lên 10 theo mẫu JSON của bạn
  const [totalPages, setTotalPages] = useState(1);
  const [data, setData] = useState([]);
  const [selectedYear, setSelectedYear] = useState("all");

  // --- LOGIC MAPPING STATUS ---
  const getStatusStyle = (status) => {
    const map = {
      0: { label: "Đã gửi", color: "bg-blue-50 text-blue-600 border-blue-100", icon: <Clock size={12}/> },
      1: { label: "Đang xử lý", color: "bg-amber-50 text-amber-600 border-amber-100", icon: <AlertCircle size={12}/> },
      2: { label: "Phê duyệt", color: "bg-emerald-50 text-emerald-600 border-emerald-100", icon: <CheckCircle2 size={12}/> },
      3: { label: "Từ chối", color: "bg-rose-50 text-rose-600 border-rose-100", icon: <XCircle size={12}/> },
      4: { label: "Đã hủy", color: "bg-slate-50 text-slate-500 border-slate-100", icon: <Trash2 size={12}/> }
    };
    return map[status] || { label: "N/A", color: "bg-gray-50", icon: null };
  };

  // --- HELPER ĐỊNH DẠNG NGÀY THÁNG (LONG -> DATE) ---
  const formatLongDate = (timestamp) => {
    if (!timestamp) return "N/A";
    // Nếu là giây (10 chữ số), nhân 1000 để sang miligiây
    const date = timestamp.toString().length === 10 ? new Date(timestamp * 1000) : new Date(timestamp);
    return date.toLocaleDateString('vi-VN');
  };

  // --- LOGIC CALL API ---
  const loadSRequest = useCallback(async (pageIndex, pageSize) => {
    setLoading(true);
    try {
      const res = await getAll(pageIndex, pageSize);
      const apiRes = res?.data;
      if (apiRes?.items) {
        setData(apiRes.items);
        setTotalPages(apiRes.pageTotal || 1);
        setPage(apiRes.pageNumber || pageIndex);
      }
    } catch (err) {
      console.error("Lỗi load data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSRequest(page, size);
  }, [id, loadSRequest, size, page]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleCancelRequest = async (dto, file) => {
    if (window.confirm("Bạn có chắc chắn muốn hủy yêu cầu này?")) {
     

      const res = await update(dto, file);
      console.log(res);
      // Gọi API hủy ở đây...

    }
  };

  // --- ĐỊNH NGHĨA CỘT ---
  const columns = [
    {
      header: "Thông tin chứng chỉ",
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-800 uppercase text-[13px]">
            {row.certificate?.name || "N/A"}
          </span>
          
        </div>
      ),
    },
    {
      header: "Kết quả",
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-xs font-bold text-blue-600">
            Điểm: {row.certificate?.score || "0"}
          </span>
         
        </div>
      ),
    },
    {
      header: "Thời hạn",
      render: (row) => (
        <div className="text-[11px] font-medium text-slate-600 flex flex-col">
          <span>Từ: {formatLongDate(row.certificate?.fromDate)}</span>
          <span>Đến: {formatLongDate(row.certificate?.toDate)}</span>
        </div>
      ),
    },
    {
      header: "Ngày yêu cầu",
      render: (row) => (
        <span className="text-xs font-semibold text-slate-500">
          {formatLongDate(row.createAt)}
        </span>
      ),
    },
    {
      header: "Trạng thái",
      render: (row) => {
        const status = getStatusStyle(row.status);
        return (
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border w-fit font-bold text-[10px] uppercase ${status.color}`}>
            {status.icon}
            {status.label}
          </div>
        );
      },
    },
    {
      header: "Thao tác",
      render: (row) => (
        <div className="flex items-center gap-2">
          {/* Chỉ hiện nút hủy nếu trạng thái là Submitted (0) hoặc Processing (1) */}
          {(row.status === 0 || row.status === 1) && (
            <button 
              // onClick={(e) => { e.stopPropagation(); handleCancelRequest(dto, file); }}
              className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors tooltip"
              title="Hủy yêu cầu"
            >
              <Trash2 size={16} />
            </button>
          )}
          
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[600px]">
      {/* Header (Giữ nguyên style của bạn) */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
        <div>
          <h3 className="text-lg font-black text-blue-900 uppercase tracking-tight">Danh sách yêu cầu</h3>
          <p className="text-xs text-slate-400 font-medium mt-1">Theo dõi trạng thái cấp phát chứng chỉ</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Filter size={14} className="text-slate-400" />
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-600 outline-none cursor-pointer"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="0">Đã gửi</option>
              <option value="2">Đã duyệt</option>
            </select>
          </div>

          <div className="relative flex-1 md:flex-none">
            <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên chứng chỉ..."
              className="w-full md:w-48 bg-slate-50 border border-slate-200 text-xs rounded-xl py-2 pl-10 pr-4 outline-none focus:bg-white focus:border-blue-400 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Table Area */}
      <div className="p-6 pt-4 relative">
        {loading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-50 backdrop-blur-[1px]">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        <DynamicTable
          columns={columns}
          data={data}
          currentPage={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onRowClickPath={(row) => `/infor?id=${row.id}`}
        />
      </div>
    </div>
  );
};

export default Submitted;