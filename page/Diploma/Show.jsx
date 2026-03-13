import React from 'react';
import { 
  Download, Printer, ChevronLeft, ShieldCheck, 
  Copy, Edit3, AlertCircle 
} from 'lucide-react';

const CertificatePreview = ({ 
  data = null, 
  showPrint = true, 
  showDownload = true, 
  showRequestCopy = true, 
  showRequestEdit = true 
}) => {
  const certData = data || {
    holderName: "NGUYỄN VĂN A",
    birthDate: "01/01/2000",
    major: "KỸ THUẬT PHẦN MỀM",
    graduationRank: "GIỎI",
    issueDate: "Ngày 15 tháng 06 năm 2024",
    serialNumber: "B123456",
    idNumber: "001/2024/DHBK",
    signer: "GS.TS TRẦN VĂN B"
  };

  return (
    <div >
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Thanh điều hướng nhỏ */}
        <div className="flex items-center justify-between px-2">
          <button className="flex items-center gap-1 text-slate-500 hover:text-blue-600 font-bold text-xs uppercase transition">
            <ChevronLeft size={16} /> Quay lại
          </button>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Chế độ xem trước văn bằng
          </div>
        </div>

         {/* Khu vực các nút bấm bên dưới */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center ">
          
          {/* Nhóm dịch vụ (Trái) */}
          <div className="flex gap-2 w-full md:w-auto ">
            {showRequestCopy && (
              <button className="flex-1 md:flex-none border border-slate-200 shadow-sm flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100 transition">
                <Copy size={16} /> Cấp bản sao
              </button>
            )}
            {showRequestEdit && (
              <button className="flex-1 md:flex-none border border-slate-200 shadow-sm flex items-center justify-center gap-2 px-5 py-2.5 bg-amber-50 text-amber-700 rounded-xl text-xs font-bold hover:bg-amber-100 transition">
                <Edit3 size={16} /> Đính chính
              </button>
            )}
          </div>

          {/* Nhóm hành động file (Phải) */}
          <div className="flex gap-2 w-full md:w-auto">
            {showPrint && (
              <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-300 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition">
                <Printer size={16} /> In bằng
              </button>
            )}
            {showDownload && (
              <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition shadow-md">
                <Download size={16} /> Tải xuống PDF
              </button>
            )}
          </div>
        </div>

        

        {/* Vùng Văn bằng Tỉ lệ 16:9 Dạng ngang */}
        <div className="flex justify-center w-full">
          <div className="relative w-full aspect-[16/9] bg-white shadow-2xl rounded-lg border-[6px] border-white ring-1 ring-slate-200 overflow-hidden">
            
            {/* Nội dung chứng chỉ */}
            <div className="h-full w-full border border-blue-900/10 p-6 md:p-10 flex flex-col items-center justify-between relative bg-[#fffdfa]">
              
              {/* Họa tiết Watermark mờ giữa bằng */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                <ShieldCheck size={200} />
              </div>

              {/* Header: Quốc hiệu & Tên trường */}
              <div className="w-full flex justify-between items-start relative z-10">
                <div className="text-left">
                  <p className="text-[8px] md:text-[10px] font-bold text-slate-500 uppercase tracking-tight">Trường Đại học Công nghệ</p>
                  <p className="text-[7px] md:text-[9px] text-slate-400 italic font-medium">Số hiệu: {certData.serialNumber}</p>
                </div>
                <div className="text-center space-y-0.5">
                  <h3 className="text-blue-900 font-bold text-[9px] md:text-[11px] tracking-widest uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h3>
                  <p className="font-bold text-[7px] md:text-[9px] border-b border-blue-900/30 w-max mx-auto pb-0.5 italic">Độc lập - Tự do - Hạnh phúc</p>
                </div>
                <div className="w-20 md:w-24"></div> {/* Spacer */}
              </div>

              {/* Body: Nội dung chính */}
              <div className="text-center space-y-2 md:space-y-4 relative z-10">
                <h2 className="text-xl md:text-3xl font-serif font-black text-blue-950 uppercase tracking-tight">BẰNG TỐT NGHIỆP ĐẠI HỌC</h2>
                <p className="text-slate-500 text-[9px] md:text-[11px] uppercase font-bold tracking-[0.2em]">Chứng nhận ông/bà:</p>
                <h1 className="text-3xl md:text-5xl font-black text-slate-900 font-serif leading-none">{certData.holderName}</h1>
                
                <div className="flex justify-center gap-6 md:gap-12 text-[10px] md:text-sm text-slate-700 font-semibold border-t border-b border-slate-100 py-2 mt-2">
                  <p>Sinh ngày: <span className="text-blue-900">{certData.birthDate}</span></p>
                  <p>Xếp loại: <span className="text-blue-900">{certData.graduationRank}</span></p>
                  <p>Ngành: <span className="text-blue-900 uppercase">{certData.major}</span></p>
                </div>
              </div>

              {/* Footer: Ngày ký & Chữ ký */}
              <div className="w-full flex justify-between items-end relative z-10">
                <div className="text-left text-[8px] md:text-[10px] text-slate-400 font-medium">
                  <p>Số vào sổ: {certData.idNumber}</p>
                </div>

                <div className="text-center min-w-[150px] md:min-w-[200px]">
                  <p className="text-[8px] md:text-[10px] italic font-medium text-slate-600">{certData.issueDate}</p>
                  <p className="font-black text-[9px] md:text-[11px] uppercase text-blue-950 mt-1">HIỆU TRƯỞNG</p>
                  <div className="h-10 md:h-14 flex items-center justify-center">
                    <span className="font-serif text-xl md:text-2xl text-blue-800/20 italic -rotate-12 select-none">Signed</span>
                  </div>
                  <p className="font-black text-[10px] md:text-[12px] text-slate-800 uppercase tracking-tight">{certData.signer}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
            {/* Ghi chú nhỏ */}
        <div className="flex items-center justify-center gap-2 text-slate-400 text-[10px] font-medium italic">
          <AlertCircle size={12} />
          <span>Văn bằng điện tử này có giá trị thay thế bản chính trong các giao dịch dân sự theo quy định.</span>
        </div>
       
      </div>
    </div>
  );
};

export default CertificatePreview;