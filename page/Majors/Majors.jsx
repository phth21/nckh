import React, { useEffect, useState, useCallback } from "react";
import DynamicTable from "../../components/dynamicTable";
import { Search, Plus, X } from "lucide-react";
import { getFaculty, addFaculty } from "../../services/facultyServices"; 
import { useNavigate } from "react-router-dom";

const Majors = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [size] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // --- 1. STATE CHO MODAL ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", searchCode: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadFaculty = useCallback(
    async (pageIndex, pageSize, searchValue = search) => {
      setLoading(true);
      try {
        const res = await getFaculty(pageIndex, pageSize, searchValue);
        const apiResponse = res.data;
        if (apiResponse?.items) {
          setData(apiResponse.items);
          setTotalPages(apiResponse.pageTotal || 1);
          setPage(apiResponse.pageNumber || pageIndex);
        }
      } catch (err) {
        console.error("Lỗi load faculty:", err);
      } finally {
        setLoading(false);
      }
    },
    [search]
  );

  useEffect(() => {
    loadFaculty(1, size);
  }, [loadFaculty, size]);

  const handleSearch = () => {
    setPage(1);
    loadFaculty(1, size, search);
  };

  // --- 2. HÀM XỬ LÝ SUBMIT ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      
      const res =  await addFaculty(formData.name, formData.searchCode); 
      console.log(res);
      alert(`Đã thêm thành công: ${formData.name}`);
      setIsModalOpen(false); // Đóng modal
      setFormData({ name: "", searchCode: "" }); // Reset form
      loadFaculty(1, size); // Refresh lại bảng
    } catch (error) {
      alert("Có lỗi xảy ra khi thêm ngành! ", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: "ID",
      render: (row) => (
        <span className="text-xs font-mono text-slate-500">
          {row.id?.substring(0, 8)}...
        </span>
      ),
    },
    {
      header: "Tên ngành",
      render: (row) => (
        <span className="font-medium text-slate-700">{row.name}</span>
      ),
    },
    {
      header: "Mã tìm kiếm",
      render: (row) => (
        <span className="text-blue-600 font-semibold">{row.searchCode || "---"}</span>
      ),
    },
   
    {
      header: "Trạng thái",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold ${
            row.state ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
          }`}
        >
          {row.state ? "Đang hoạt động" : "Ngừng hoạt động"}
        </span>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
      
      {/* HEADER */}
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
        <h3 className="text-lg font-bold text-blue-900 uppercase tracking-tight">
          Thông tin về các khoa / ngành
        </h3>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search onClick={handleSearch} size={16} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Tìm tên, mã..."
              className="w-64 bg-slate-50 border border-slate-200 text-xs rounded-xl py-2 pl-10 pr-4 outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all"
            />
          </div>

          <button 
            onClick={() => setIsModalOpen(true)} // Mở Modal
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-4 rounded-xl transition-all shadow-md active:scale-95"
          >
            <Plus size={16} />
            Thêm ngành
          </button>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="relative">
        {loading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-50">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        <DynamicTable
          columns={columns}
          data={data}
          currentPage={page}
          totalPages={totalPages}
          pageSize={size}
          onPageChange={(p) => loadFaculty(p, size, search)}
          onRowClickPath={(row) => `/faculty?id=${row.id}`}
        />
      </div>

      {/* --- 3. GIAO DIỆN MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Thêm ngành mới</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 ml-1">Tên ngành</label>
                <input
                  required
                  type="text"
                  placeholder="Ví dụ: Công nghệ thông tin"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 ml-1">Mã tìm kiếm (Code)</label>
                <input
                  required
                  type="text"
                  placeholder="Ví dụ: CNTT-01"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none"
                  value={formData.searchCode}
                  onChange={(e) => setFormData({...formData, searchCode: e.target.value})}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 text-sm font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="flex-1 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2 disabled:bg-slate-400"
                >
                  {isSubmitting ? "Đang xử lý..." : "Xác nhận thêm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Majors;