import React, { useState, useEffect, useCallback } from "react";
import DynamicTable from "../../components/dynamicTable";
import { getAll, getRequestInfor } from "../../services/reuqestServices"; 
import { Filter, Search, Trash2, Clock, CheckCircle2, XCircle, AlertCircle, Eye, X, ShieldAlert } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { format } from 'date-fns';

const RequestType = {
  0: "Bổ sung chứng chỉ",
  1: "Yêu cầu chỉnh sửa",
  2: "Yêu cầu bản sao"
};

const FIELD_LABELS = {
  id: "Mã định danh",
  createAt: "Ngày tạo",
  status: "Trạng thái",
  type: "Loại yêu cầu",
  notes: "Ghi chú/Lý do",
  fullName: "Họ và tên",
  diplomaName: "Tên văn bằng",
  major: "Ngành đào tạo",
  graduationYear: "Năm tốt nghiệp",
  identityNumber: "CCCD/CMND",
  name: "Tên chứng chỉ",
  score: "Kết quả/Điểm số",
  fromDate: "Ngày hiệu lực",
  toDate: "Ngày hết hạn"
};

const Submitted = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [data, setData] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedType, setSelectedType] = useState("all");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const formatDate = (timestamp) => {
  return format(new Date(timestamp * 1000), 'dd-MM-yyyy');
};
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

  const formatLongDate = (timestamp) => {
    if (!timestamp) return "---";
    const date = new Date(timestamp);
    return date.toLocaleDateString('vi-VN');
  };

  const loadSRequest = useCallback(async (pageIndex, pageSize) => {
    setLoading(true);
    try {
      const res = await getAll(pageIndex, pageSize);
      const apiRes = res?.data || res;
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

  // Mở modal và lấy chi tiết từ API
  const handleViewDetails = async (row) => {
    setSelectedRequest(row);
    setShowModal(true);
    setLoadingDetail(true);
    try {
      const res = await getRequestInfor(row.id);
      setDetailData(res?.data || res);
    } catch (err) {
      console.error("Lỗi lấy chi tiết:", err);
      setDetailData(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const columns = [
    {
      header: "Thông tin chứng chỉ",
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-800 uppercase text-[11px]">
            {RequestType[row.type] || "Không xác định"}
          </span>
          
        </div>
      ),
    },
    {
      header: "Ngày yêu cầu",
      render: (row) => (
        <span className="text-xs font-semibold text-slate-500">
          {formatDate(row.createAt)}
        </span>
      ),
    },
    {
      header: "Trạng thái",
      render: (row) => {
        const status = getStatusStyle(row.status);
        return (
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border w-fit font-bold text-[10px] uppercase ${status.color}`}>
            {status.icon} {status.label}
          </div>
        );
      },
    },
    {
      header: "Thao tác",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleViewDetails(row)}
            className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Eye size={16} />
          </button>
          {(row.status === 0 || row.status === 1) && (
            <button className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6 font-sans text-slate-600 bg-[#f8fafc] min-h-screen pb-10">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest px-2">
        <Clock size={14} />
        <span>Lịch sử gửi yêu cầu</span>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
          <h3 className="text-lg font-black text-blue-900 uppercase tracking-tight">Hồ sơ đã nộp</h3>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <Filter size={14} className="text-slate-400" />
              <select className="bg-transparent text-[11px] font-bold text-slate-600 outline-none cursor-pointer">
                <option value="all">Tất cả loại</option>
                <option value="0">Cấp mới</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-6 relative">
          {loading && (
            <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 backdrop-blur-[1px]">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          <DynamicTable
            columns={columns}
            data={data}
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
          />
        </div>
      </div>

      {/* MODAL CHI TIẾT */}
      {showModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-[32px] shadow-2xl w-[95%] max-w-lg max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in duration-300">
            
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 flex-shrink-0">
              <div>
                <h4 className="font-black text-blue-900 uppercase text-[13px] tracking-tight">Chi tiết yêu cầu</h4>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {selectedRequest.id?.split('-')[0]}</p>
              </div>
              <button 
                onClick={() => { setShowModal(false); setDetailData(null); }} 
                className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto custom-scrollbar flex-1 bg-white">
              {loadingDetail ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Đang tải dữ liệu...</p>
                </div>
              ) : detailData ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                  {Object.entries(detailData).map(([key, value]) => {
                    if (typeof value === 'object' && value !== null) return null;
                    console.log(detailData);
                    const label = FIELD_LABELS[key] || key;
                    const isLongText = key === 'notes' || (value && value.toString().length > 40);

                    return (
                      <div key={key} className={isLongText ? "col-span-1 sm:col-span-2" : "col-span-1"}>
                        <label className="block text-[9px] font-black text-slate-400 uppercase mb-1 ml-1 tracking-wider">
                          {label}
                        </label>
                        {isLongText ? (
                          <div className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-700 font-medium leading-relaxed min-h-[60px]">
                            {value || "---"}
                          </div>
                        ) : (
                          <div className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-700 font-bold overflow-hidden text-ellipsis whitespace-nowrap">
                            {key.toLowerCase().includes('date') || key === 'createAt' ? formatLongDate(value) : (value || "---")}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center bg-rose-50 rounded-2xl border border-rose-100">
                  <ShieldAlert className="mx-auto text-rose-500 mb-2" size={24} />
                  <p className="text-rose-600 text-[10px] font-bold">Không tìm thấy thông tin chi tiết.</p>
                </div>
              )}
            </div>

            <div className="p-5 bg-slate-50/80 border-t border-slate-100 flex-shrink-0">
              <button 
                onClick={() => { setShowModal(false); setDetailData(null); }}
                className="w-full py-3 rounded-xl font-black text-[10px] uppercase tracking-widest bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all active:scale-95 shadow-sm"
              >
                Đóng lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Submitted;