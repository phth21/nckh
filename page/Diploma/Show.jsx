import React from 'react';
import { Download, Share2, Printer, ChevronLeft, ShieldCheck } from 'lucide-react';

const CertificatePreview = () => {
  // Dữ liệu mẫu (Ông có thể nhận dữ liệu này từ props hoặc location.state)
  const certData = {
    holderName: "NGUYỄN VĂN A",
    birthDate: "01/01/2000",
    major: "KỸ THUẬT PHẦN MỀM",
    graduationRank: "GIỎI",
    issueDate: "Ngày 15 tháng 06 năm 2024",
    serialNumber: "B123456",
    idNumber: "001/2024/DHBK",
    signer: "Hiệu trưởng - GS.TS Trần Văn B"
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-10 px-4">
      {/* Thanh công cụ phía trên */}
      <div className="max-w-4xl w-full flex justify-between items-center mb-8">
        <button className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition font-medium">
          
        </button>
        
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm">
            <Printer size={18} /> In bằng
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200 transition">
            <Download size={18} /> Tải xuống PDF
          </button>
        </div>
      </div>

      {/* Vùng hiển thị Văn bằng */}
      <div className="relative group">
        {/* Lớp nền hiệu ứng đổ bóng */}
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
        
        {/* Khung văn bằng chính */}
        <div className="relative w-full max-w-[842px] aspect-[1.414/1] bg-white shadow-2xl rounded-sm p-1 md:p-2 border-[12px] border-white ring-1 ring-slate-200">
          
          {/* Họa tiết viền (Border trang trí) */}
          <div className="h-full w-full border-[3px] border-double border-blue-900/20 p-8 md:p-12 flex flex-col items-center justify-between text-center relative overflow-hidden">
            
            {/* Hình mờ logo (Watermark) */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
              <ShieldCheck size={400} />
            </div>

            {/* Phần đầu: Quốc hiệu & Tên đơn vị */}
            <div className="space-y-2 relative z-10">
              <h3 className="text-blue-900 font-bold text-lg md:text-xl tracking-widest uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h3>
              <p className="font-semibold text-sm md:text-base border-b-2 border-blue-900 w-max mx-auto pb-1">Độc lập - Tự do - Hạnh phúc</p>
              <div className="mt-6">
                <p className="text-slate-500 font-medium italic">Hiệu trưởng Trường Đại học Công nghệ</p>
                <h2 className="text-2xl md:text-4xl font-serif font-black text-blue-900 mt-2 uppercase">BẰNG TỐT NGHIỆP ĐẠI HỌC</h2>
              </div>
            </div>

            {/* Phần thân: Thông tin người nhận */}
            <div className="my-8 space-y-4 relative z-10">
              <p className="text-slate-600 text-lg uppercase tracking-tight">Chứng nhận ông/bà:</p>
              <h1 className="text-3xl md:text-5xl font-black text-slate-900 font-serif">{certData.holderName}</h1>
              
              <div className="grid grid-cols-2 gap-y-2 text-sm md:text-base text-slate-700 font-medium max-w-lg mx-auto mt-6">
                <div className="text-left">Sinh ngày: <span className="text-slate-950 font-bold">{certData.birthDate}</span></div>
                <div className="text-left">Xếp loại: <span className="text-slate-950 font-bold">{certData.graduationRank}</span></div>
                <div className="text-left col-span-2">Chuyên ngành: <span className="text-slate-950 font-bold">{certData.major}</span></div>
              </div>
            </div>

            {/* Phần chân: Ngày ký & Số hiệu */}
            <div className="w-full flex justify-between items-end relative z-10">
              <div className="text-left text-[10px] md:text-xs text-slate-500 space-y-1">
                <p>Số hiệu: <span className="font-bold">{certData.serialNumber}</span></p>
                <p>Số vào sổ: <span className="font-bold">{certData.idNumber}</span></p>
              </div>

              <div className="text-center">
                <p className="text-xs md:text-sm italic text-slate-700">{certData.issueDate}</p>
                <p className="font-bold text-sm md:text-base uppercase text-blue-950 mt-1">HIỆU TRƯỞNG</p>
                <div className="h-16 flex items-center justify-center">
                   {/* Giả lập chữ ký */}
                   <span className="font-serif text-2xl text-blue-800 opacity-60 italic tracking-tighter">Sign: {certData.signer.split(' ').pop()}</span>
                </div>
                <p className="font-bold text-sm text-slate-900">{certData.signer}</p>
              </div>
            </div>

          </div>
        </div>
      </div>

    
    </div>
  );
};

export default CertificatePreview;