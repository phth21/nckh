import { User, BookOpen, FileCheck } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import IssueTemplate from "../../components/issueTemplate";
import * as copyService from "../../services/copyServices";
import * as diplomaService from "../../services/diplomaServices";
import { useNavigate } from "react-router-dom";
const IssueCopy = () => {
  const location = useLocation();
  const isAdmin = localStorage.getItem("role") === "Admin";
  const queryParams = new URLSearchParams(location.search);
  const id = queryParams.get("id");
  const isCreate = queryParams.get("isCreate") !== null;
  const navigate = useNavigate();
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [initialData, setInitialData] = useState({
    SignerName: "",
    CopyIssueDate: new Date().toISOString().split("T")[0],
    CopyQuantity: 1,
    ReceiverName: "",
    HolderName: "",
    BirthDate: "",
    CitizenId: "",
    DiplomaId: "",
    major: "", 
    GraduationYear: "",
    SerialNumber: "",
    graduationRank: "",
    Notes: ""
  });

  useEffect(() => {
    const fetchDiplomaData = async () => {
      if (!id) {
        setIsDataLoaded(true);
        return;
      }

      try {
        const response = await diplomaService.getById(id);
        const data = response?.data || response; 

        if (data && data.DiplomaId) {
          setInitialData({
            SignerName: data.RecipientSignatureName || "",
            CopyIssueDate: new Date().toISOString().split("T")[0],
            CopyQuantity: 1,
            ReceiverName: data.HolderName || "",
            HolderName: data.HolderName || "",
            BirthDate: data.BirthDate || "", 
            CitizenId: data.CitizenId || "",
            DiplomaId: data.DiplomaId || "",
            major: data.Major || "",
            GraduationYear: data.GraduationYear || "",
            SerialNumber: data.SerialNumber || "",
            graduationRank: data.GraduationRank || "",
            Notes: data.Notes || ""
          });
        }
      } catch (error) {
        console.error("Lỗi fetch API:", error);
      } finally {
        setIsDataLoaded(true);
      }
    };

    fetchDiplomaData();
  }, [id]);

  const fieldsConfig = [
    {
      groupTitle: "Thông tin cấp bản sao",
      icon: <FileCheck size={16} />,
      items: [
        { name: "SignerName", label: "Người ký cấp bản sao *", placeholder: "Tên người ký" },
        { name: "CopyIssueDate", label: "Ngày cấp bản sao *", type: "date" },
        { name: "CopyQuantity", label: "Số lượng bản sao *", type: "number" },
        { name: "ReceiverName", label: "Người nhận bản sao *", placeholder: "Tên người nhận" }
      ]
    },
    {
      groupTitle: "Thông tin người được cấp (Chỉ xem)",
      icon: <User size={16} />,
      items: [
        { name: "HolderName", label: "Họ và tên", disabled: true }, // KHÔNG CHO SỬA
        { name: "BirthDate", label: "Ngày sinh", type: "date", disabled: true }, // KHÔNG CHO SỬA
        { name: "CitizenId", label: "CCCD/CMND", disabled: true } // KHÔNG CHO SỬA
      ]
    },
    {
      groupTitle: "Dữ liệu trích lục từ sổ gốc (Chỉ xem)",
      icon: <BookOpen size={16} />,
      items: [
        { name: "DiplomaId", label: "ID Văn bằng", disabled: true }, // KHÔNG CHO SỬA
        { name: "graduationRank", label: "Xếp loại", type: "select", options: ["Xuất sắc", "Giỏi", "Khá", "Trung bình"], disabled: true }, // KHÔNG CHO SỬA
        { name: "major", label: "Ngành đào tạo", disabled: true }, // KHÔNG CHO SỬA
        { name: "GraduationYear", label: "Năm tốt nghiệp", type: "number", disabled: true }, // KHÔNG CHO SỬA
        { name: "SerialNumber", label: "Số hiệu văn bằng", disabled: true }, // KHÔNG CHO SỬA
        { name: "Notes", label: "Ghi chú/Lý do cấp *", placeholder: "Nhập lý do cấp bản sao..." } // CHO PHÉP SỬA
      ]
    }
  ];

  const handleAdminSubmit = async (formData) => {
    return await copyService.updateCopy(id, isCreate, formData.Notes);
  };

  const handleUserSubmit = async (formData) => {
  try {
    // 1. Gọi API gửi yêu cầu
    const kq = await copyService.issueCopyByUser(id, formData.Notes);

    // 2. Kiểm tra kết quả trả về
    if (kq) {
      // Nếu thành công, điều hướng sang trang kết quả
      // Lưu ý: useNavigate phải được khai báo ở đầu Component: const navigate = useNavigate();
      navigate("/result");
    } else {
      alert("Có lỗi xảy ra khi gửi yêu cầu.");
    }
  } catch (error) {
    console.error("Lỗi submit:", error);
    alert("Không thể kết nối đến máy chủ.");
  }
};

  if (!isDataLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-blue-600 font-bold animate-pulse">Đang tải dữ liệu gốc...</div>
      </div>
    );
  }

  return (
    <IssueTemplate
      key={initialData.DiplomaId || "empty"} 
      title="Sổ cấp bản sao từ sổ gốc"
      subTitle={`Cập nhật bản sao cho ID: ${initialData.DiplomaId}`}
      initialState={initialData}
      fields={fieldsConfig}
      type="4"
      isAdmin={isAdmin} 
      onAdminSubmit={handleAdminSubmit}
      onUserSubmit={handleUserSubmit}
      showExcelButton={false}
    />
  );
};

export default IssueCopy;