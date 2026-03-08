import React, { useState, useEffect, useCallback, useRef } from "react";
import DynamicTable from "../../components/dynamicTable";
import { getFacultyId } from "../../services/facultyServices";
import { ArrowUpDown, Filter, Search, Plus, FileSpreadsheet, UserPlus, ChevronDown } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";

const Faculty = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const id = searchParams.get("id");

  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [data, setData] = useState([]);
  
  // --- NEW STATES ---
  const [showAddOptions, setShowAddOptions] = useState(false);
  const [selectedYear, setSelectedYear] = useState("all");
  const dropdownRef = useRef(null);

  const handlePageChange = () => {
    
  }
  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowAddOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatDate = (isoString) => {
    if (!isoString) return "N/A";
    const datePart = isoString.split("T")[0];
    const [year, month, day] = datePart.split("-");
    return `${day}/${month}/${year}`;
  };

  const getDtoList = (dataString) => {
    try {
      const parsed = JSON.parse(dataString);
      return parsed.dto || [];
    } catch (e) {
      return [];
    }
  };

  const getDocType = (tableValue) => {
    switch (tableValue) {
      case 0: return { label: "Diploma", color: "bg-blue-100 text-blue-700 border-blue-200" };
      case 1: return { label: "Amend", color: "bg-orange-100 text-orange-700 border-orange-200" };
      case 2: return { label: "Revoke", color: "bg-red-100 text-red-700 border-red-200" };
      default: return { label: "Unknown", color: "bg-slate-100 text-slate-700 border-slate-200" };
    }
  };

  const loadStudent = useCallback(async (facultyId, pageIndex, pageSize) => {
    if (!facultyId) return;
    setLoading(true);
    try {
      // Giả sử API nhận thêm tham số năm tốt nghiệp (khóa)
      const res = await getFacultyId(facultyId, pageIndex, pageSize, selectedYear !== "all" ? selectedYear : "");
      const apiRes = res.data;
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
  }, [selectedYear]);

  useEffect(() => {
    loadStudent(id, 1, size);
  }, [id, loadStudent, size]);

  const columns = [
    {
      header: "Số hiệu văn bằng",
      render: (row) => {
        const dtoList = getDtoList(row.data);
        return dtoList.map((item, idx) => <div key={idx} className="text-xs font-mono">{item.SerialNumber}</div>);
      },
    },
    {
      header: "Họ tên",
      render: (row) => {
        const dtoList = getDtoList(row.data);
        return (
          <div className="flex flex-col gap-1">
            {dtoList.map((item, idx) => (
              <span key={idx} className="font-semibold text-slate-800 uppercase text-[13px]">{item.HolderName}</span>
            ))}
          </div>
        );
      },
    },
    {
      header: "Năm tốt nghiệp",
      render: (row) => {
        const dtoList = getDtoList(row.data);
        return dtoList.map((item, idx) => <div key={idx} className="text-xs font-bold text-slate-500">{item.GraduationYear}</div>);
      },
    },
    {
      header: "Xếp loại",
      render: (row) => {
        const dtoList = getDtoList(row.data);
        return dtoList.map((item, idx) => (
          <div key={idx} className="text-xs font-medium">{item.GraduationRank}</div>
        ));
      },
    },
    {
      header: "Loại hồ sơ",
      render: (row) => {
        const type = getDocType(row.table);
        return (
          <span className={`px-2 py-1 rounded-md text-[10px] font-bold border ${type.color}`}>
            {type.label}
          </span>
        );
      },
    },
    {
      header: "Ngày cấp",
      render: (row) => <span className="text-xs text-slate-500 font-medium">{formatDate(row.timestamp)}</span>,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[600px]">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
        <div>
          <h3 className="text-lg font-black text-blue-900 uppercase tracking-tight">Danh sách cấp phát</h3>
          <p className="text-xs text-slate-400 font-medium mt-1">Quản lý hồ sơ sinh viên theo khoa</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* FILTER KHÓA */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Filter size={14} className="text-slate-400" />
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-600 outline-none cursor-pointer"
            >
              <option value="all">Tất cả khóa</option>
              <option value="2024">Khóa 2024</option>
              <option value="2023">Khóa 2023</option>
              <option value="2022">Khóa 2022</option>
            </select>
          </div>

          {/* SEARCH */}
          <div className="relative flex-1 md:flex-none">
            <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên, số hiệu..."
              className="w-full md:w-48 bg-slate-50 border border-slate-200 text-xs rounded-xl py-2 pl-10 pr-4 outline-none focus:bg-white focus:border-blue-400 transition-all"
            />
          </div>

          {/* ADD STUDENT DROPDOWN */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setShowAddOptions(!showAddOptions)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-lg shadow-blue-100 active:scale-95"
            >
              <Plus size={16} />
              Thêm sinh viên
              <ChevronDown size={14} className={`transition-transform duration-200 ${showAddOptions ? 'rotate-180' : ''}`} />
            </button>

            {showAddOptions && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-xl z-[60] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <button 
                  onClick={() => navigate(`/add-manual?facultyId=${id}`)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left text-xs font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-slate-50"
                >
                  <UserPlus size={16} />
                  Nhập thủ công
                </button>
                <button 
                  onClick={() => navigate(`/process`)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left text-xs font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                >
                  <FileSpreadsheet size={16} />
                  Nhập từ file Excel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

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

export default Faculty;