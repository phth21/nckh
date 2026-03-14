import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DynamicTable from '../../components/dynamicTable';
import { 
  Clock, CheckCircle, ShieldAlert, Ban, Trash2, 
  Search, Send, Eye, ArrowUpDown, X, FileCheck, FileX, ExternalLink, Loader2 
} from 'lucide-react';
import { getAllByAdmin, getRequestInfor, rejectRequest } from "../../services/reuqestServices";

// --- MAPPING CẤU HÌNH ---
const REQUEST_TYPES = {
  0: { label: "Cấp văn bằng", color: "text-blue-600 bg-blue-50", path: "request" },
  1: { label: "Chỉnh sửa", color: "text-purple-600 bg-purple-50", path: "amend" },
  2: { label: "Cấp bản sao", color: "text-indigo-600 bg-indigo-50", path: "copy" }
};

const STATUS_CONFIG = {
  0: { label: "Đã gửi", color: "bg-blue-50 text-blue-600 border-blue-100", icon: <Send size={12}/> },
  1: { label: "Đang xử lý", color: "bg-amber-50 text-amber-600 border-amber-100", icon: <Clock size={12}/> },
  2: { label: "Phê duyệt", color: "bg-emerald-50 text-emerald-600 border-emerald-100", icon: <CheckCircle size={12}/> },
  3: { label: "Từ chối", color: "bg-rose-50 text-rose-600 border-rose-100", icon: <ShieldAlert size={12}/> },
  4: { label: "Đã hủy", color: "bg-slate-50 text-slate-500 border-slate-100", icon: <Ban size={12}/> }
};

const FIELD_LABELS = {
  id: "Mã định danh",
  createAt: "Ngày tạo",
  status: "Trạng thái hệ thống",
  type: "Loại yêu cầu",
  notes: "Ghi chú/Lý do",
  fullName: "Họ và tên",
  diplomaName: "Tên văn bằng",
  major: "Ngành đào tạo",
  graduationYear: "Năm tốt nghiệp",
  identityNumber: "CCCD/CMND",
};

const Approval = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem("role"); // Lấy role từ storage
  
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [size] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState(0);
  const [sortOrder, setSortOrder] = useState("desc");

  // State cho Modal Chi tiết
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // --- STATE MỚI CHO TỪ CHỐI (REJECT) ---
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectId, setRejectId] = useState(null);
  const [rejectNote, setRejectNote] = useState("");
  const [submittingReject, setSubmittingReject] = useState(false);

  const loadRequests = useCallback(async (pageIndex) => {
    setLoading(true);
    try {
      const res = await getAllByAdmin(pageIndex, size, searchTerm, "", filterStatus, sortOrder);
      const apiRes = res?.data || res;
      if (apiRes) {
        setData(apiRes.items || []);
        setTotalPages(apiRes.pageTotal || 1);
        setPage(apiRes.pageNumber || pageIndex);
      }
    } catch (err) {
      console.error("Lỗi API danh sách:", err);
    } finally {
      setLoading(false);
    }
  }, [size, searchTerm, filterStatus, sortOrder]);

  useEffect(() => {
    loadRequests(page);
  }, [page, loadRequests]);

  const handleOpenDetail = async (request) => {
    setSelectedRequest(request);
    setShowModal(true);
    setLoadingDetail(true);
    try {
      const res = await getRequestInfor(request.id);
      setDetailData(res?.data || res);
    } catch (err) {
      setDetailData(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  

  // --- CẬP NHẬT LOGIC ĐIỀU HƯỚNG THEO LOẠI YÊU CẦU ---
  const handleNavigateDetail = (request) => {
   
    const sourceData = detailData || request;
    console.log(sourceData);
    const config = REQUEST_TYPES[request.type];

    if (!config) return;

    let targetId = sourceData.id; // Mặc định là ID yêu cầu (Loại 0 - Cấp văn bằng)

    switch (Number(sourceData.type)) {
      case 1: // Chỉnh sửa (amend)
        targetId = sourceData.originId || sourceData.id;
        break;
      case 2: // Cấp bản sao (copy)
        targetId = sourceData.diplomaId || sourceData.id;
        break;
      default: // Cấp văn bằng (request)
        targetId = sourceData.id;
        break;
    }
    if (config) navigate(`/${config.path}?id=${targetId}`);
    navigate(`/${config.path}?id=${targetId}`);
  };
  // --- LOGIC TỪ CHỐI/XÓA MỚI ---
  const handleDeleteClick = (id) => {
    if (role === "Admin") {
      setRejectId(id);
      setRejectNote("");
      setShowRejectModal(true);
    } else {
      // Nếu là User, từ chối không cần lý do (note = "")
      if (window.confirm("Bạn có chắc chắn muốn hủy yêu cầu này?")) {
        confirmReject(id, "");
      }
    }
  };

  const confirmReject = async (id, note) => {
    setSubmittingReject(true);
    try {
      const res = await rejectRequest(id, note);
      if (res) {
        alert("Thành công!");
        setShowRejectModal(false);
        loadRequests(page); // Reload dữ liệu
      }
    } catch (err) {
      console.error("Lỗi khi từ chối:", err);
      alert("Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setSubmittingReject(false);
    }
  };

  const columns = [
    {
      header: "Mã yêu cầu",
      render: (row) => <span className="text-[10px] font-mono text-slate-400">#{row.id?.split('-')[0]}</span>
    },
    {
      header: "Loại",
      render: (row) => {
        const type = REQUEST_TYPES[row.type] || { label: "Khác", color: "bg-slate-100" };
        return <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${type.color}`}>{type.label}</span>;
      }
    },
    {
      header: "Ghi chú",
      render: (row) => <span className="text-xs text-slate-600 truncate max-w-[150px] inline-block">{row.notes || "---"}</span>
    },
    {
      header: "Thời gian",
      render: (row) => <span className="text-[11px] text-slate-500 font-medium">{new Date(row.createAt).toLocaleString('vi-VN')}</span>
    },
    {
      header: "Trạng thái",
      render: (row) => {
        const status = STATUS_CONFIG[row.status] || STATUS_CONFIG[0];
        return (
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border w-fit font-bold text-[10px] uppercase ${status.color}`}>
            {status.icon} {status.label}
          </div>
        );
      }
    },
    {
      header: "Thao tác",
      render: (row) => (
        <div className="flex items-center gap-1">
          <button onClick={() => handleOpenDetail(row)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-xl transition-all" title="Xem chi tiết">
            <Eye size={15}/>
          </button>
          {/* Thay đổi nút xóa ở đây */}
          <button 
            onClick={() => handleDeleteClick(row.id)} 
            disabled={row.status === 3 || row.status === 4}
            className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all disabled:opacity-30" 
            title="Từ chối/Hủy"
          >
            <Trash2 size={15}/>
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 font-sans text-slate-600 bg-[#f8fafc] min-h-screen pb-10">
      {/* TABS */}
      <div className="flex gap-2 bg-slate-100 p-1 rounded-2xl w-fit">
        <TabButton active={activeTab === 'pending'} onClick={() => {setActiveTab('pending'); setFilterStatus(0); setPage(1);}} icon={<Clock size={16}/>} label="Chờ duyệt" />
        <TabButton active={activeTab === 'approved'} onClick={() => {setActiveTab('approved'); setFilterStatus(2); setPage(1);}} icon={<FileCheck size={16}/>} label="Chấp nhận" />
        <TabButton active={activeTab === 'rejected'} onClick={() => {setActiveTab('rejected'); setFilterStatus(3); setPage(1);}} icon={<FileX size={16}/>} label="Từ chối" />
      </div>

      {/* FILTER BAR */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input 
            type="text" 
            placeholder="Tìm mã hoặc nội dung..." 
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:ring-2 ring-blue-500/10"
            onChange={(e) => {setSearchTerm(e.target.value); setPage(1);}}
          />
        </div>
        <button 
          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowUpDown size={14} className="text-blue-500" />
          {sortOrder === 'asc' ? "Cũ nhất" : "Mới nhất"}
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-24 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500 mb-2" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Đang tải dữ liệu...</p>
          </div>
        ) : (
          <div className="[&_table]:w-full [&_thead]:bg-slate-50/50 [&_th]:text-[10px] [&_th]:font-black [&_th]:uppercase [&_th]:py-4 [&_th]:px-6 [&_td]:py-4 [&_td]:px-6 [&_tr]:border-b [&_tr]:border-slate-50">
            <DynamicTable
              columns={columns}
              data={data}
              currentPage={page}
              totalPages={totalPages}
              pageSize={size}
              onPageChange={(p) => setPage(p)}
            />
          </div>
        )}
      </div>

      {/* MODAL CHI TIẾT */}
      {showModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[32px] shadow-2xl w-[95%] max-w-lg max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in duration-300">
            
            {/* Header Modal */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 flex-shrink-0">
              <div>
                <h4 className="font-black text-blue-900 uppercase text-[13px] tracking-tight">Chi tiết hồ sơ</h4>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {selectedRequest.id?.split('-')[0]}</p>
              </div>
              <button 
                onClick={() => { setShowModal(false); setDetailData(null); }} 
                className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
              >
                <X size={18} />
              </button>
            </div>
            
            {/* Body Modal */}
            <div className="p-5 overflow-y-auto custom-scrollbar flex-1 bg-white">
              {loadingDetail ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-[10px] font-black text-slate-400 uppercase">Đang tải...</p>
                </div>
              ) : detailData ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                  {Object.entries(detailData).map(([key, value]) => {
                    if (typeof value === 'object' && value !== null) return null;
                    console.log(detailData);
                    const label = FIELD_LABELS[key] || key.replace(/([A-Z])/g, ' $1').trim();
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
                          <input 
                            type="text" 
                            readOnly 
                            value={value || "---"} 
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-700 outline-none font-bold"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center bg-rose-50 rounded-2xl border border-rose-100">
                  <ShieldAlert className="mx-auto text-rose-500 mb-2" size={24} />
                  <p className="text-rose-600 text-[10px] font-bold">Lỗi kết nối dữ liệu.</p>
                </div>
              )}
            </div>

            {/* Footer Modal - Đã sửa logic nút điều hướng */}
            <div className="p-5 bg-slate-50/80 flex flex-col sm:flex-row gap-3 border-t border-slate-100 flex-shrink-0">
              <button 
                onClick={() => { setShowModal(false); setDetailData(null); }}
                className="order-2 sm:order-1 flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all"
              >
                Đóng
              </button>

              <button 
                onClick={() => handleNavigateDetail(selectedRequest)}
                className={`order-1 sm:order-2 flex-[1.5] flex items-center justify-center gap-2 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest text-white shadow-lg transition-all active:scale-95 ${
                  // Nếu trạng thái là 0 (Chờ duyệt), để màu xanh Blue, ngược lại (Đã duyệt/Từ chối) để màu Slate/Dark
                  selectedRequest.status === 0 
                    ? 'bg-blue-600 shadow-blue-100 hover:bg-blue-700' 
                    : 'bg-slate-800 shadow-slate-100 hover:bg-slate-900'
                }`}
              >
                {/* Thay đổi text dựa trên trạng thái */}
                <span>{selectedRequest.status === 0 ? 'Tiến hành xử lý' : 'Xem nội dung văn bằng'}</span>
                <ExternalLink size={12} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TỪ CHỐI CHO ADMIN */}
      {showRejectModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 mb-6 text-rose-600">
              <div className="p-3 bg-rose-50 rounded-2xl"><ShieldAlert size={24} /></div>
              <div>
                <h4 className="font-black uppercase text-sm tracking-tight">Từ chối yêu cầu</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Vui lòng cung cấp lý do cụ thể</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 ml-1">Lý do từ chối (Ghi chú)</label>
                <textarea 
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:ring-2 ring-rose-500/10 font-medium min-h-[120px]"
                  placeholder="Nhập lý do tại đây..."
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                />
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowRejectModal(false)}
                  className="flex-1 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  disabled={!rejectNote.trim() || submittingReject}
                  onClick={() => confirmReject(rejectId, rejectNote)}
                  className="flex-[2] py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-rose-600 text-white shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submittingReject ? <Loader2 size={14} className="animate-spin" /> : "Xác nhận từ chối"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-tighter transition-all ${active ? 'bg-white text-blue-600 shadow-md ring-1 ring-slate-200/50 scale-105' : 'text-slate-500 hover:text-slate-800'}`}>
    {icon} {label}
  </button>
);

export default Approval;