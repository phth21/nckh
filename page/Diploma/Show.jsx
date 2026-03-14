import React, { useEffect, useState, useMemo } from 'react';
import { 
  Download, Printer, ChevronLeft, ShieldCheck, 
  Copy, Edit3, AlertCircle, Loader2, Clock, History, CheckCircle2,
  FileX2 // Icon mới cho nút thu hồi
} from 'lucide-react';
import * as diplomaService from "../../services/diplomaServices";
import { useNavigate, useLocation } from "react-router-dom";

const CertificatePreview = ({ 
  isPro = true, 
  showPrint = true, 
  showDownload = true,
  isAdmin = false // Thêm prop này để kiểm soát nút Thu hồi
}) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const diplomaId = useMemo(() => {
    return new URLSearchParams(location.search).get('id');
  }, [location.search]);

  const [historyData] = useState([
    { id: 1, type: 'issue', title: 'Phát hành văn bằng gốc', date: '20/05/2023 08:30', user: 'Hệ thống', status: 'success' },
    { id: 2, type: 'copy', title: 'Cấp bản sao lần 1', date: '15/01/2024 14:20', user: 'Admin - Nguyễn Văn A', status: 'success' },
    { id: 3, type: 'amend', title: 'Chỉnh sửa thông tin ngày sinh', date: '10/02/2024 09:00', user: 'Admin - Trần Thị B', status: 'success' },
  ]);

  useEffect(() => {
    let currentUrl = null;
    const fetchDiploma = async () => {
      if (!diplomaId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const result = await diplomaService.showDiploma(diplomaId);
        const file = new Blob([result], { type: 'application/pdf' });
        currentUrl = URL.createObjectURL(file);
        setPdfUrl(`${currentUrl}#view=FitH&toolbar=0&navpanes=0`);
      } catch (error) {
        console.error("Lỗi tải văn bằng:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDiploma();
    return () => { if (currentUrl) URL.revokeObjectURL(currentUrl); };
  }, [diplomaId]);

  // Hàm xử lý thu hồi
  const handleRevoke = () => {
    if (window.confirm("CẢNH BÁO: Bạn có chắc chắn muốn THU HỒI văn bằng này? Hành động này sẽ được ghi lại vĩnh viễn trên Blockchain và văn bằng sẽ không còn giá trị pháp lý.")) {
      console.log("Đang thực hiện thu hồi ID:", diplomaId);
      // Gọi API revoke ở đây
    }
  };

  const handleDownload = () => {
    if (pdfUrl) {
      const pureUrl = pdfUrl.split('#')[0];
      const link = document.createElement('a');
      link.href = pureUrl;
      link.download = `VanBang_${diplomaId || 'Export'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handlePrint = () => {
    const iframe = document.getElementById('pdf-iframe');
    if (iframe) {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] py-6 md:py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Navigation */}
        <div className="flex items-center justify-between px-1">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold text-[10px] uppercase tracking-wider transition-all"
          >
            <ChevronLeft size={16} /> Quay lại
          </button>
          <div className="hidden sm:block text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
            Hệ thống quản lý văn bằng số
          </div>
        </div>

        {/* Action Buttons Section */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between ">
          
          {/* Nhóm chức năng nghiệp vụ (Trái) */}
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            {isPro && (
              <>
                <button 
                  onClick={() => navigate(`/copy?id=${diplomaId}`)}
                  disabled={!diplomaId}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-blue-200 hover:bg-blue-50/50 disabled:opacity-50 transition-all shadow-sm"
                >
                  <Copy size={14} /> Cấp bản sao
                </button>
                <button 
                  onClick={() => navigate(`/amend?id=${diplomaId}`)}
                  disabled={!diplomaId}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-amber-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-amber-200 hover:bg-amber-50/50 disabled:opacity-50 transition-all shadow-sm"
                >
                  <Edit3 size={14} /> Chỉnh sửa
                </button>
              </>
            )}

            {/* Nút THU HỒI - Chỉ hiện khi isAdmin là true */}
            {isAdmin && (
              <button 
                onClick={handleRevoke}
                disabled={!diplomaId}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 disabled:opacity-50 transition-all shadow-sm"
              >
                <FileX2 size={14} /> Thu hồi bằng
              </button>
            )}
          </div>

          {/* Nhóm chức năng tệp tin (Phải) */}
          <div className="flex gap-2 w-full lg:w-auto border-t lg:border-t-0 pt-4 lg:pt-0">
            {showPrint && (
              <button 
                onClick={handlePrint}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm"
              >
                <Printer size={14} /> In bằng
              </button>
            )}
            {showDownload && (
              <button 
                onClick={handleDownload}
                className="flex-[1.5] md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 hover:shadow-lg transition-all shadow-md active:scale-95"
              >
                <Download size={14} /> Tải PDF
              </button>
            )}
          </div>
        </div>

        {/* PDF Preview Frame */}
        <div className="relative">
          <div className="relative w-full aspect-[1/1.4] md:aspect-[1.414/1] bg-white shadow-xl rounded-2xl border-[4px] md:border-[8px] border-white ring-1 ring-slate-200 overflow-hidden">
            {loading ? (
              <div className="h-full w-full flex flex-col items-center justify-center gap-3 bg-slate-50">
                <Loader2 className="animate-spin text-blue-600" size={32} />
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Đang xác thực tài liệu...</p>
              </div>
            ) : pdfUrl ? (
              <iframe id="pdf-iframe" src={pdfUrl} className="h-full w-full border-none" title="Certificate Viewer" />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 px-6 text-center bg-slate-50">
                <AlertCircle size={40} className="mb-4 opacity-20 text-slate-900" />
                <p className="font-black text-[10px] uppercase tracking-[0.2em]">Không tìm thấy dữ liệu văn bằng</p>
              </div>
            )}
          </div>
        </div>

        {/* Timeline History Section */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <History size={20} />
            </div>
            <div>
              <h3 className="text-[12px] font-black uppercase tracking-[0.2em] text-slate-800">Truy xuất nguồn gốc</h3>
              <p className="text-[9px] text-slate-400 uppercase tracking-wider mt-0.5">Lịch sử biến động văn bằng</p>
            </div>
          </div>

          <div className="relative ml-4 md:ml-6 border-l-2 border-slate-100 space-y-10 pb-2">
            {historyData.map((item) => (
              <div key={item.id} className="relative pl-8">
                <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-4 border-white shadow-sm ring-1 
                  ${item.type === 'issue' ? 'bg-green-500 ring-green-100' : 
                    item.type === 'copy' ? 'bg-blue-500 ring-blue-100' : 
                    'bg-amber-500 ring-amber-100'}`} 
                />
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      {item.title}
                      <CheckCircle2 size={14} className="text-green-500" />
                    </h4>
                    <div className="flex items-center gap-4 text-[11px] text-slate-400 font-medium">
                       <Clock size={12} /> {item.date} 
                       <span className="mx-2">•</span>
                       Thực hiện: <span className="text-slate-600 font-semibold">{item.user}</span>
                    </div>
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border
                    ${item.type === 'issue' ? 'bg-green-50 text-green-600 border-green-100' : 
                      item.type === 'copy' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                      'bg-amber-50 text-amber-600 border-amber-100'}`}>
                    {item.type === 'issue' ? 'Gốc' : item.type === 'copy' ? 'Bản sao' : 'Đính chính'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Security */}
        <div className="flex flex-col items-center gap-3 pt-4">
          <div className="flex items-center gap-2 text-green-600 font-bold text-[10px] uppercase tracking-wider bg-green-50/50 px-4 py-2 rounded-full border border-green-100 shadow-sm">
            <ShieldCheck size={16} /> Dữ liệu đã được ghi nhận trên sổ cái Blockchain Arweave
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificatePreview;