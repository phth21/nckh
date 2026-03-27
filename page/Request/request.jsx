import { User, Award } from "lucide-react";
import React, { useState } from 'react';
import IssueTemplate from "../../components/issueTemplate";
import * as certi from "../../services/certificateServices";

const Request = () => {
  const [account] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isAdmin = localStorage.getItem("role") === "Admin";
  const initialState = {
    name: "", 
    score: "", 
    type: "Chứng chỉ ngoại ngữ", 
    fromDate: "", 
    toDate: "", 
    evidenceFile: null, 
    major: "",
    year: new Date().getFullYear(),
  };

  const fieldsConfig = [
    {
      groupTitle: "Thông tin định danh",
      icon: <User size={16} />,
      items: [
        { 
          name: "type", 
          label: "Loại hình", 
          type: "select", 
          options: ["Chứng chỉ ngoại ngữ", "Chứng chỉ tin học", "Chứng chỉ chuyên môn", "Khác"] 
        },
        { 
          name: "name", 
          label: "Tên văn bằng/Chứng chỉ *", 
          placeholder: "Ví dụ: IELTS, Bằng Tốt Nghiệp..." 
        },
        { 
          name: "score", 
          label: "Kết quả/Điểm số", 
          placeholder: "8.5...",
          fullWidth: true
        },
      ]
    },
    {
      groupTitle: "Chi tiết chuyên môn & Tệp đính kèm",
      icon: <Award size={16} />,
      items: [
       
        { name: "fromDate", label: "Ngày hiệu lực *", type: "date" },
        { name: "toDate", label: "Ngày hết hạn", type: "date" },
        { 
          name: "evidenceFile", 
          label: "Tệp minh chứng (Ảnh/PDF) *", 
          type: "file", 
          fullWidth: true 
        },
      ]
    }
  ];

  const getCertificateTypeEnum = (typeName) => {
    const map = {
      "Chứng chỉ ngoại ngữ": 0,
      "Chứng chỉ tin học": 1,
      "Chứng chỉ chuyên môn": 2,
      "Khác": 3
    };
    return map[typeName] ?? 3;
  };

 const handleDiplomaSubmit = async (formData) => {
   setIsSubmitting(true);
    try {

      alert("jztr");
      const queryParams = {
       FromDate: formData.fromDate ? new Date(formData.fromDate).getTime() : null,
ToDate: formData.toDate ? new Date(formData.toDate).getTime() : null,
        Name: formData.name,
        Type: getCertificateTypeEnum(formData.type),
        Score: String(formData.score) 
      };

     
      const fileInput = document.querySelector('input[name="evidenceFile"]');
      const file = fileInput?.files[0]; 
      

      if (!file) {
        alert("Vui lòng tải lên tệp minh chứng!");
        return;
      }

      console.log("Kiểm tra file thực sự:", file instanceof File); 

      const res = await certi.issue(queryParams, file);
      
      alert("Gửi yêu cầu thành công!");
      console.log("Response:", res);
    } catch (err) {
      console.error("Submit Error:", err);
      const errMsg = err.response?.data?.message || err.message || "Lỗi không xác định";
      alert("Có lỗi xảy ra: " + errMsg);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      {account && (
        <div className="max-w-4xl mx-auto mb-4 flex justify-end">
          <div className="bg-white px-4 py-2 rounded-xl border border-blue-200 shadow-sm text-xs font-bold text-blue-700">
            Ví: {account.substring(0, 6)}...{account.slice(-4)}
          </div>
        </div>
      )}

      <IssueTemplate 
        title="Yêu cầu bổ sung chứng chỉ"
        subTitle="Hệ thống xác thực và lưu trữ dữ liệu"
        initialState={initialState}
        fields={fieldsConfig}
        onSubmitApi={handleDiplomaSubmit}
        type="0"
        showExcelButton={false}
        isAdmin={isAdmin} 
      
        onAdminSubmit={null}
        onUserSubmit={handleDiplomaSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default Request;