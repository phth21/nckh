import React, { useState, useEffect, useCallback } from "react";
import DynamicTable from "../../components/dynamicTable";
import { useNavigate } from "react-router-dom";
import * as logs from "../../services/logServices";

import {
  LayoutDashboard,
  FileSearch,
  Clock,
  Fingerprint,
  ShieldCheck,
  Search,
  User,
  ExternalLink
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTableFilter, setActiveTableFilter] = useState("all");

  const getTableTypeInfo = (tableValue) => {
    switch (tableValue) {
      case 0: return { label: "Cấp mới", color: "text-emerald-600 bg-emerald-50 border-emerald-100" };
      case 1: return { label: "Chỉnh sửa", color: "text-amber-600 bg-amber-50 border-amber-100" };
      case 2: return { label: "Bản sao", color: "text-blue-600 bg-blue-50 border-blue-100" };
      default: return null;
    }
  };

  const parseFirstDto = (rawData) => {
    if (!rawData) return { name: "---", major: "---", year: "---", count: 0 };
    try {
      const parsed = typeof rawData === "string" ? JSON.parse(rawData) : rawData;
      const dtoList = parsed && Array.isArray(parsed.dto) ? parsed.dto : [];
      if (dtoList.length === 0) return { name: "---", major: "---", year: "---", count: 0 };
      return {
        name: dtoList[0].HolderName,
        major: dtoList[0].Major,
        year: dtoList[0].Year,
        count: dtoList.length
      };
    } catch (error) {
      return { name: "Lỗi dữ liệu", major: "---", year: "---", count: 0, error };
    }
  };

  // const loadLogs = useCallback(
  //   async (pageIndex, pageSize) => {
  //     setLoading(true);
  //     try {
  //       const res = await logs.getLogs(pageIndex, pageSize, searchTerm, "", "newest");
  //       const apiResponse = res.data;

  //       if (apiResponse && apiResponse.items) {
  //         // Lọc table !== 3 và lọc theo tab ngay tại client (hoặc truyền param nếu API hỗ trợ)
  //         const filteredItems = apiResponse.items.filter(item => {
  //           const isNotTable3 = item.table !== 3;
  //           const matchesTab = activeTableFilter === "all" || item.table === activeTableFilter;
  //           return isNotTable3 && matchesTab;
  //         });

  //         setData(filteredItems);
  //         setTotalPages(apiResponse.pageTotal || 1);
  //         setPage(apiResponse.pageNumber || pageIndex);
  //       }
  //     } catch (error) {
  //       console.error("Lỗi tải dữ liệu:", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   },
  //   [searchTerm, activeTableFilter]
  // );

  const loadLogs = useCallback(async (pageIndex, pageSize) => {
  setLoading(true);

  setTimeout(() => {
    const fakeItems = [
      {
        issuer: "0xA1B2C3D4E5F6G7H8I9",
        timestamp: Date.now(),
        table: 0,
        data: JSON.stringify({
          dto: [
            { HolderName: "Nguyễn Văn Anh", Major: "Công nghệ thông tin", Year: 2022 }
          ]
        })
      },
      {
        issuer: "0xZZYYXX1122334455",
        timestamp: Date.now() - 86400000,
        table: 1,
        data: JSON.stringify({
          dto: [
            { HolderName: "Trần Thị Bình", Major: "Kế toán", Year: 2021 },
          
          ]
        })
      },
      {
        issuer: "0xABCDEF999999",
        timestamp: Date.now() - 2 * 86400000,
        table: 2,
        data: JSON.stringify({
          dto: [
            { HolderName: "Lê Văn Cường", Major: "Luật", Year: 2020 }
          ]
        })
      },
      {
        issuer: "0xHELLO123456789",
        timestamp: Date.now() - 3 * 86400000,
        table: 0,
        data: JSON.stringify({
          dto: [
            { HolderName: "Phạm Thị Dung", Major: "Marketing", Year: 2023 }
          ]
        })
      }
    ];

    const filteredItems = fakeItems.filter(item => {
      const isNotTable3 = item.table !== 3;
      const matchesTab =
        activeTableFilter === "all" || item.table === activeTableFilter;
      const matchesSearch =
        !searchTerm ||
        item.issuer.toLowerCase().includes(searchTerm.toLowerCase());

      return isNotTable3 && matchesTab && matchesSearch;
    });

    setData(filteredItems);
    setTotalPages(1);
    setPage(1);
    setLoading(false);
  }, 500); 
}, [searchTerm, activeTableFilter]);
  useEffect(() => {
    loadLogs(1, size);
  }, [loadLogs, size]);

  const columns = [
    {
      header: "Mã Giao Dịch",
      render: (row) => (
        <div className="flex items-center gap-2 group cursor-help">
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
            <Fingerprint size={14} />
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-[11px] font-bold text-slate-600">
              {row.issuer?.substring(0, 10)}...
            </span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tight flex items-center gap-1">
              <Clock size={10} /> {new Date(row.timestamp).toLocaleDateString("vi-VN")}
            </span>
          </div>
        </div>
      )
    },
    {
      header: "Phân Loại",
      render: (row) => {
        const type = getTableTypeInfo(row.table);
        return type ? (
          <span className={`px-2 py-1 rounded-md text-[9px] font-black border uppercase tracking-widest whitespace-nowrap ${type.color}`}>
            {type.label}
          </span>
        ) : null;
      }
    },
    {
      header: "Chủ Văn Bằng",
      render: (row) => {
        const info = parseFirstDto(row.data);
        return (
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold text-slate-700 uppercase truncate max-w-[150px]">
              {info.name}
            </span>
            {info.count > 1 && (
              <span className="bg-slate-100 text-slate-500 text-[9px] font-black px-1.5 py-0.5 rounded border border-slate-200">
                +{info.count - 1}
              </span>
            )}
          </div>
        );
      }
    },
    {
      header: "Ngành Đào Tạo",
      render: (row) => {
        const info = parseFirstDto(row.data);
        return (
          <span className="text-[11px] font-semibold text-slate-500 truncate max-w-[200px] block">
            {info.major}
          </span>
        );
      }
    },
    {
      header: "Năm TN",
      render: (row) => {
        const info = parseFirstDto(row.data);
        return (
          <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
            {info.year}
          </span>
        );
      }
    },
    {
      header: "Thao Tác",
      render: (row) => (
        <button
          onClick={() => navigate("/diploma", { state: { fullData: row } })}
          className="p-2 hover:bg-slate-100 text-slate-400 hover:text-blue-600 rounded-lg transition-all"
          title="Xem chi tiết"
        >
          <ExternalLink size={16} />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 font-sans text-slate-600 bg-[#f8fafc] min-h-screen pb-10">
      <div className="max-w-7xl mx-auto space-y-6">
        
     <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <div className="p-3 bg-blue-600 rounded-xl text-white shadow-lg">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
              Hệ thống quản lý chứng chỉ và văn bằng
            </h2>
            <p className="text-slate-400 text-sm font-medium">
              Bảng nhật ký giao dịch
            </p>
          </div>
        </div>

        {(
          <button
            type="button"
            onClick={() => {
              navigate("/process", {
                state: { excelType: type }
              });
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:border-blue-300 transition-all shadow-sm"
          >
            <FileUp size={18} className="text-blue-600" />
              Phê duyệt hồ sơ
          </button>
        )}
      </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          
          <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row justify-between items-center gap-4">
            
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/50">
              {["all", 0, 1, 2].map((id) => (
                <button
                  key={id}
                  onClick={() => setActiveTableFilter(id)}
                  className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTableFilter === id
                      ? "bg-white text-blue-600 shadow-sm border border-slate-200/50"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {id === "all" ? "Tất cả" : id === 0 ? "Cấp mới" : id === 1 ? "Chỉnh sửa" : "Bản sao"}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="TÌM KIẾM NHANH..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium outline-none focus:bg-white focus:border-blue-400 transition-all placeholder:text-slate-300"
              />
            </div>
          </div>

          <div className="relative overflow-hidden">
            {loading && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-50 font-black text-[10px] text-blue-600 tracking-[0.3em] uppercase animate-pulse">
                Đang cập nhật...
              </div>
            )}
            
            <div className="[&_table]:w-full [&_thead]:bg-slate-50/50 [&_th]:text-[10px] [&_th]:font-black [&_th]:uppercase [&_th]:tracking-widest [&_th]:text-slate-400 [&_th]:py-4 [&_th]:px-6 [&_td]:py-4 [&_td]:px-6 [&_tr]:border-b [&_tr]:border-slate-50 [&_tr:hover]:bg-slate-50/30 transition-all">
              <DynamicTable
                columns={columns}
                data={data}
                currentPage={page}
                totalPages={totalPages}
                pageSize={size}
                onPageChange={(p) => loadLogs(p, size)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;