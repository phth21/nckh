import React, { useState, useRef } from "react";
import {
  CloudUpload,
  Database,
  ShieldCheck,
  FileSpreadsheet,
  X,
  ArrowLeft,
  FileText,
  Download,
  AlertCircle,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useExcel } from "../../hooks/useExcel";
import * as utils from "../../components/utils/utils";
import { ethers } from "ethers";
import { validate } from "../../services/facultyServices";

const StepItem = ({ step, active, label, icon }) => (
  <div className={`flex items-center gap-3 z-10 ${active ? "opacity-100" : "opacity-40"}`}>
    <div
      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-md transition-all duration-500 ${
        active
          ? "bg-blue-600 text-white scale-110"
          : "bg-slate-100 text-slate-400"
      }`}
    >
      {icon}
    </div>
    <div className="hidden md:block text-left">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Bước {step}</p>
      <p className={`text-sm font-bold ${active ? "text-blue-900" : "text-slate-400"}`}>{label}</p>
    </div>
  </div>
);

const HandleExcel = ({
  title = "Xử lý danh sách dữ liệu CSV",
  // processType , // "diploma" | "amend" | "insertStudent"
  // excelType ,
  // onSubmit,
  // onSuccessRedirect = "/dashboard",
}) => {
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [account, setAccount] = useState(null);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  
  
  const { excelType } = location.state || {};

 const typeList = {
    "0": "diploma",
    "1": "amend",
    "2": "revoke",
    "4": "copy",
    "5": "student"
  };

   
  const processType = typeList[excelType]
  const { dataList, handleSetDataList, isSubmitting } = useExcel({}, null);

  const templateConfig = {
    diploma: ["holderName", "citizenId", "birthDate", "birthPlace", "gender", "ethnicity", "nationality", "major", "graduationYear", "graduationRank", "recipientSignatureName", "notes"],
    student: ["firstName", "lastName", "citizenId", "birthDate", "birthPlace", "gender", "ethnicity", "nationality"],
    amend: ["originId","holderName","citizenId","birthDate","birthPlace","gender","ethnicity","nationality","recipientSignatureName","notes","reason","content"],
    copy : ["receiverName","count","notes","singerName","serialNumber","holderName", "citizenId", "birthDate", "major", "graduationYear"],
    revoke : ["oldId", "adjustmentContent", "holderName", "citizenId", "birthDate", "birthPlace", "gender", "ethnicity", "nationality", "major", "graduationYear", "graduationRank", "recipientSignatureName", "notes"],
    default: ["column1", "column2", "column3"]
  };

  const currentHeaders = templateConfig[processType] || templateConfig.default;

  const downloadCSVTemplate = () => {
    const csvContent = currentHeaders.join(",") + "\n";
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Mau_Nhap_${processType}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const onFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileExtension = file.name.split(".").pop().toLowerCase();
    if (fileExtension !== "csv") {
      alert("❌ Định dạng file không hợp lệ! Vui lòng chỉ sử dụng file .csv");
      e.target.value = ""; // Reset input
      setFileName("");
      return;
    }

    setFileName(file.name);

    try {
      const data = await utils.handleFileUpload(e, excelType);
      console.log(data);
      if (!Array.isArray(data) || data.length === 0) {
        // alert("File rỗng hoặc cấu hình cột không khớp.");
        return;
      }
      console.log(data[0].holderName);
      if (data[0].major) {
        const majors = [...new Set(data.map(x => x.major))];
        const response = await validate(majors);
        if (!response.data.check) {
          alert("Ngành học không tồn tại: " + response.data.invalidList.join(", "));
          return;
        }
      }

      handleSetDataList(data);
      setTimeout(() => setCurrentStep(2), 500);
    } catch (error) {
      console.error(error);
      alert("Lỗi khi đọc nội dung file CSV.");
    }
  };



  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Vui lòng cài đặt MetaMask");
      return null;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const connectedAcc = accounts[0];
      setAccount(connectedAcc);
      return connectedAcc;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const HandleRevoke = async () =>{

  };

  const HandleAmend = async () =>{

  };

  function formatDate(dateStr) {
  const [day, month, year] = dateStr.split("/");
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}
  

const handleDiploma = async () => {
 try {
      if (!dataList || dataList.length === 0) {
        alert("Không có dữ liệu để xử lý");
        return;
      }
      

      let currentAcc = account;

      if (!currentAcc) {
        currentAcc = await connectWallet();
        if (!currentAcc) return;
      }

      const formattedList = dataList.map((formData) => ({
       holderName: formData.holderName,
      citizenId: formData.citizenId,
      birthDate: formatDate(formData.birthDate),
      birthPlace: formData.birthPlace,
      gender: formData.gender,
      ethnicity: formData.ethnicity,
      nationality: formData.nationality,
      major: formData.major,
      graduationYear: Number(formData.graduationYear),
      graduationRank: formData.graduationRank,     
      recipientSignatureName: formData.recipientSignatureName,
      notes: formData.notes,
      // serialNumber: formData.serialNumber || "DIP-" + Date.now(),
      //   holderName: formData.holderName,
      //   citizenId: formData.citizenId,
      //   birthDate: formData.birthDate,
      //   birthPlace: formData.birthPlace,
      //   gender: formData.gender,
      //   ethnicity: formData.ethnicity,
      //   nationality: formData.nationality,
      //   major: formData.major,
      //   graduationYear: Number(formData.graduationYear),
      //   graduationRank: formData.graduationRank,
      //   Id: "",
      //   recipientSignatureName: formData.recipientSignatureName,
      //   notes: formData.notes,
      //   documentHash:
      //     formData.documentHash &&
      //     formData.documentHash !==
      //       "0x0000000000000000000000000000000000000000000000000000000000000000"
      //       ? formData.documentHash
      //       : ethers.keccak256(
      //           ethers.toUtf8Bytes(JSON.stringify(formData))
      //         ),
      //   arweaveId: formData.arweaveId || "",
      //   issueTimestamp: Math.floor(Date.now() / 1000),
      //   isValid: true,
      //   amendmentCount: 0,
      }));

      const txHash = await utils.startBulkProcess("diploma", formattedList);

      if (txHash) {
        setCurrentStep(3);

        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      alert("Lỗi: " + (err.reason || err.message));
    }
  };


// const handleDiplomaSubmit = async (formData) => {
//   try {
//     let currentAcc = account;

//     if (!currentAcc) {
//       currentAcc = await connectWallet();
//       if (!currentAcc) return;
//     }

//     const finalData = {
    
//       holderName: formData.holderName,
//       citizenId: formData.citizenId,
//       birthDate: formData.birthDate,
//       birthPlace: formData.birthPlace,
//       gender: formData.gender,
//       ethnicity: formData.ethnicity,
//       nationality: formData.nationality,
//       major: formData.major,
//       graduationYear: Number(formData.graduationYear),
//       graduationRank: formData.graduationRank,

//       // Id: "",   

//       recipientSignatureName: formData.recipientSignatureName,
//       notes: formData.notes,

     
//     };

//     console.log("Final object gửi đi:", finalData);

//     const txHash = await utils.startBulkProcess("diploma", [finalData]);

//     if (txHash) {
//       alert("Phát hành văn bằng thành công!\nTx Hash: " + txHash);
//     }

//   } catch (err) {
//     console.error(err);
//     alert("Có lỗi xảy ra: " + (err.reason || err.message));
//   }
// };


// const handleDiploma = async () => {
//   // 1. Kiểm tra đầu vào
//   if (!dataList || dataList.length === 0) {
//     alert("Không có dữ liệu để xử lý");
//     return;
//   }

//   try {
//     console.log(`Bắt đầu xử lý danh sách gồm ${dataList.length} mục...`);

//     // 2. Lặp qua từng phần tử trong dataList
//     for (const item of dataList) {
//       // Gọi đến hàm xử lý đơn lẻ đã có của bạn
//       // Chúng ta await để đảm bảo giao dịch này xong mới sang giao dịch kế tiếp
//       await handleDiplomaSubmit(item);
      
//       console.log(`Đã xử lý xong cho: ${item.holderName}`);
//     }

//     // 3. Thông báo sau khi tất cả đã hoàn tất
//     setCurrentStep(3); // Nếu bạn có dùng step này
//     alert("Đã xử lý hoàn tất toàn bộ danh sách!");
    
//     setTimeout(() => {
//       navigate("/dashboard");
//     }, 1500);

//   } catch (err) {
//     // Nếu một cái bị lỗi, vòng lặp sẽ dừng lại ở đây
//     console.error("Lỗi khi xử lý danh sách:", err);
//     alert("Quá trình xử lý bị gián đoạn: " + (err.message || "Lỗi không xác định"));
//   }
// };
  const HandleCopy = async () =>{

  };

  const HandleStudent = async () => {

  };

  const typeExecutor = {
    "0": handleDiploma,
    "1": HandleAmend,
    "2": HandleRevoke,
    "4": HandleCopy,
    "5": HandleStudent
  };
 const handleFinalProcess = async () => {
  try {
    console.log(excelType);
    const execute = typeExecutor[excelType];

    if (!execute) {
      throw new Error(`Loại hình ${excelType} không hợp lệ.`);
    }

    
    await execute();

  } catch (err) {
    console.error("Error in final process:", err);
    alert("Lỗi thực thi: " + (err.reason || err.message));
  }
};

  return (
    <div className="space-y-6 bg-[#f8fafc] min-h-screen pb-10 p-6 font-sans text-slate-900">
      {/* Step Progress */}
      <div className="bg-white p-4 rounded-2xl border shadow-sm max-w-5xl mx-auto">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <StepItem step={1} active={currentStep >= 1} label="Tải lên CSV" icon={<CloudUpload size={18} />} />
          <StepItem step={2} active={currentStep >= 2} label="Xem trước" icon={<Database size={18} />} />
          <StepItem step={3} active={currentStep >= 3} label="Hoàn tất" icon={<ShieldCheck size={18} />} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* STEP 1: UPLOAD AREA */}
        {currentStep === 1 && (
          <div className="relative bg-white p-20 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center space-y-6 min-h-[480px] shadow-sm transition-all hover:border-blue-300">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center animate-bounce-slow">
                <FileText size={40} className="text-blue-600" />
            </div>
            
            <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold">{title}</h3>
                <div className="flex items-center justify-center gap-2 text-amber-600 bg-amber-50 px-4 py-1.5 rounded-full text-xs font-bold">
                    <AlertCircle size={14} />
                    Hệ thống chỉ chấp nhận tệp tin có đuôi .csv
                </div>
            </div>

            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={onFileChange} 
              className="hidden" 
              accept=".csv" 
            />

            <button 
                onClick={() => fileInputRef.current.click()} 
                className="px-10 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-2xl shadow-xl shadow-purple-100 transition-all active:scale-95 flex items-center gap-3"
            >
              <CloudUpload size={22} />
              Chọn tệp CSV từ máy tính
            </button>

            {/* Template Download Section */}
            <div className="absolute bottom-8 left-10">
                <button 
                    onClick={downloadCSVTemplate}
                    className="flex items-center gap-3 text-slate-500 hover:text-blue-600 transition-all font-semibold group"
                >
                    <div className="p-2.5 bg-slate-100 group-hover:bg-blue-50 rounded-xl transition-colors">
                        <Download size={18} className="text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <div className="text-left">
                        <p className="text-sm leading-none border-b border-slate-300 group-hover:border-blue-600">Tải tệp mẫu mẫu CSV</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-tighter mt-1">Dành cho {processType}</p>
                    </div>
                </button>
            </div>
          </div>
        )}

        {/* STEP 2: REVIEW TABLE */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
            <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
              <div className="p-6 border-b flex justify-between items-center bg-slate-50/50">
                <div>
                    <h3 className="text-lg font-bold text-slate-800">Kiểm tra dữ liệu tải lên</h3>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mt-1">Tổng cộng: {dataList.length} dòng dữ liệu</p>
                </div>
                <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl border shadow-sm">
                  <FileText size={16} className="text-blue-600" />
                  <span className="text-sm font-bold text-slate-700 max-w-[200px] truncate">{fileName}</span>
                  <button onClick={() => setCurrentStep(1)} className="ml-2 text-slate-300 hover:text-red-500 transition-colors">
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto max-h-[450px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white shadow-sm z-10">
                    <tr className="text-[11px] font-black uppercase text-slate-400 border-b bg-white">
                      <th className="px-6 py-5">STT</th>
                      {currentHeaders.map(h => <th key={h} className="px-6 py-5">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {dataList.map((row, idx) => (
                      <tr key={idx} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="px-6 py-4 text-xs font-mono text-slate-300">{idx + 1}</td>
                        {currentHeaders.map(h => (
                          <td key={h} className="px-6 py-4 text-sm font-semibold text-slate-600">
                            {row[h] || <span className="text-slate-300 italic">Trống</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border shadow-sm">
              <button onClick={() => setCurrentStep(1)} className="flex items-center gap-2 text-slate-500 font-bold hover:text-slate-800 transition-colors px-4">
                <ArrowLeft size={18} /> Chọn tệp khác
              </button>
              <button
                onClick={handleFinalProcess}
                disabled={isSubmitting}
                className="px-12 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-100 disabled:bg-slate-300 transition-all active:scale-95"
              >
                {isSubmitting ? "Đang xử lý..." : "Xác nhận & Lưu hệ thống"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS */}
        {currentStep === 3 && (
          <div className="bg-white p-24 rounded-[40px] border shadow-2xl text-center space-y-6 animate-in zoom-in duration-500">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto ring-8 ring-green-50/50">
                <ShieldCheck size={50} className="text-green-500" />
            </div>
            <div className="space-y-2">
                <h2 className="text-3xl font-black text-slate-800">Hoàn tất quy trình</h2>
                <p className="text-slate-500 text-lg">Dữ liệu đã được cập nhật thành công vào sổ cái.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HandleExcel;