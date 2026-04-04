/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback, useRef } from "react";
import DynamicTable from "../../components/dynamicTable";
import { getFacultyId } from "../../services/facultyServices";
import { ArrowUpDown, Filter, Search, Plus } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";

const Faculty = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const facultyId = searchParams.get("id");
  const facultyName = searchParams.get("name");

  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [data, setData] = useState([]);

  const [selectedYear, setSelectedYear] = useState(0);
  const [searchText, setSearchText] = useState("none");

  const dropdownRef = useRef(null);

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

  const getDocType = (tableValue) => {
    switch (tableValue) {
      case 0:
        return { label: "Diploma", color: "bg-blue-100 text-blue-700 border-blue-200" };
      case 1:
        return { label: "Amend", color: "bg-orange-100 text-orange-700 border-orange-200" };
      case 2:
        return { label: "Revoke", color: "bg-red-100 text-red-700 border-red-200" };
      default:
        return { label: "Unknown", color: "bg-slate-100 text-slate-700 border-slate-200" };
    }
  };

  const loadStudent = useCallback(async (facultyId, pageIndex, pageSize, yearFilter, search) => {
    if (!facultyId) return;
    setLoading(true);
    try {
      const res = await getFacultyId(facultyId, pageIndex, pageSize, yearFilter, search);
      const apiRes = res.data;
      if (apiRes?.items) {
        setData(apiRes.items);
        console.log(apiRes.items);
        setTotalPages(apiRes.pageTotal || 1);
        setPage(apiRes.pageNumber || pageIndex);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudent(facultyId, page, size, selectedYear, searchText);
  }, [facultyId, page, size, selectedYear, searchText, loadStudent]);

  const handlePageChange = (p) => {
    setPage(p);
  };

  const columns = [
    {
      header: "Số hiệu văn bằng",
      render: (row) => (
        <div className="text-xs font-mono">
          {row.id || "N/A"}
        </div>
      ),
    },
    {
      header: "Họ tên",
      render: (row) => (
        <span className="font-semibold text-slate-800 uppercase text-[13px]">
          {row.holderName || "N/A"}
        </span>
      ),
    },
    {
      header: "Năm tốt nghiệp",
      render: (row) => (
        <div className="text-xs font-bold text-slate-500">
          {row.graduationYear || "N/A"}
        </div>
      ),
    },
    {
      header: "Xếp loại",
      render: (row) => (
        <div className="text-xs font-medium">
          {row.graduationRank || "N/A"}
        </div>
      ),
    },
   
    {
      header: "Sinh nhật",
      render: (row) => (
        <span className="text-xs text-slate-500 font-medium">
          {formatDate(row.birthDate)}
        </span>
      ),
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
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Filter size={14} className="text-slate-400" />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-600 outline-none cursor-pointer"
            >
              <option value="0">Tất cả khóa</option>
              <option value="2024">Khóa 2024</option>
              <option value="2023">Khóa 2023</option>
              <option value="2022">Khóa 2022</option>
            </select>
          </div>

          <div className="relative flex-1 md:flex-none">
            <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên, số hiệu..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full md:w-48 bg-slate-50 border border-slate-200 text-xs rounded-xl py-2 pl-10 pr-4 outline-none focus:bg-white focus:border-blue-400 transition-all"
            />
          </div>

          <button
            onClick={() => navigate(`/studentform?facultyId=${facultyId}&&name=${facultyName}`)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-lg shadow-blue-100 active:scale-95"
          >
            <Plus size={16} />
            Thêm sinh viên
          </button>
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
          onRowClickPath={(row) => `/infor?id=${row.citizenId}`}
        />
      </div>
    </div>
  );
};

export default Faculty;