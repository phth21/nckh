import { User, FileText, Fingerprint, Calendar } from "lucide-react";
import React, { useMemo, useState, useEffect } from "react";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import IssueTemplate from "../../components/issueTemplate";
import * as utils from "../../components/utils/utils";
import * as diplomaService from "../../services/diplomaServices";
import { issueAmendByUser } from "../../services/amedServices";

const IssueAmend = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const id = searchParams.get("id");
  const { fullData: stateFullData, selectedPerson: statePerson } = location.state || {};

  const [initialDataFromApi, setInitialDataFromApi] = useState(null);
  const [loading, setLoading] = useState(false);

  const isAdmin = localStorage.getItem("role") === "Admin";

  const formatDate = (d) => (d ? new Date(d).toISOString().split("T")[0] : "");

  useEffect(() => {
    const fetchDiplomaData = async () => {
      if (!id || statePerson) return;
      try {
        setLoading(true);
        const response = await diplomaService.getById(id);
        const data = response?.data || response;
        if (data) setInitialDataFromApi(data);
      } catch (error) {
        console.error("Lỗi fetch API:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDiplomaData();
  }, [id, statePerson]);

  // Giải phẳng dữ liệu (Flatten) để IssueTemplate có thể map vào các ô input qua props 'name'
  const dynamicInitialState = useMemo(() => {
    const person = statePerson || initialDataFromApi;
    const full = stateFullData || initialDataFromApi;

    return {
      originId: id || full?.id || "",
      holderName: person?.HolderName || person?.holderName || "",
      citizenId: person?.CitizenId || person?.citizenId || "",
      birthDate: formatDate(person?.BirthDate || person?.birthDate),
      birthPlace: person?.BirthPlace || person?.birthPlace || "",
      gender: person?.Gender || person?.gender || "",
      ethnicity: person?.Ethnicity || person?.ethnicity || "Kinh",
      nationality: person?.Nationality || person?.nationality || "Việt Nam",
      recipientSignatureName: person?.RecipientSignatureName || person?.recipientSignatureName || "",
      notes: person?.Notes || person?.notes || "",
      reason: "Điều chỉnh thông tin văn bằng",
      content: `Điều chỉnh dựa trên văn bằng gốc ID: ${id || full?.id || ""}`,
    };
  }, [statePerson, stateFullData, initialDataFromApi, id]);

  const fieldsConfig = [
    {
      groupTitle: "Xác thực văn bằng gốc",
      icon: <Fingerprint size={16} />,
      items: [
        { name: "originId", label: "ID văn bằng gốc", disabled: true },
        { name: "citizenId", label: "Số CCCD/CMND" },
      ]
    },
    {
      groupTitle: "Nội dung điều chỉnh",
      icon: <FileText size={16} />,
      items: [
        { name: "reason", label: "Lý do điều chỉnh", fullWidth: true },
        { name: "content", label: "Nội dung chi tiết", type: "textarea", fullWidth: true }
      ]
    },
    {
      groupTitle: "Thông tin nhân thân cập nhật",
      icon: <User size={16} />,
      items: [
        { name: "holderName", label: "Họ và tên" },
        { name: "birthDate", label: "Ngày sinh", type: "date" },
        { name: "birthPlace", label: "Nơi sinh" },
        { name: "gender", label: "Giới tính" },
      ]
    },
    {
      groupTitle: "Thông tin cấp mới",
      icon: <Calendar size={16} />,
      items: [
        { name: "recipientSignatureName", label: "Người ký xác nhận" },
        { name: "notes", label: "Ghi chú thêm", type: "textarea" }
      ]
    }
  ];

  // Logic dành cho User (Gửi yêu cầu chờ duyệt)
  const handleUserSubmit = async (formData) => {
    try {
      // Đóng gói lại thành cấu trúc DTO mà backend yêu cầu
      const payload = {
        holderName: formData.holderName,
        citizenId: formData.citizenId,
        birthDate: formData.birthDate,
        birthPlace: formData.birthPlace,
        gender: formData.gender,
        ethnicity: formData.ethnicity,
        nationality: formData.nationality,
        Id: "",
        recipientSignatureName: formData.recipientSignatureName,
        notes: formData.notes,
        reason: formData.reason,
        content: formData.content
      };

      const res = await issueAmendByUser(formData.originId, payload);
      if (res) {
        alert("Gửi yêu cầu điều chỉnh thành công! Vui lòng chờ phê duyệt.");
        navigate("/result"); // Chuyển hướng sau khi thành công
      }
    } catch (error) {
      console.error("Lỗi User submit:", error);
      alert("Không thể gửi yêu cầu. Vui lòng thử lại.");
    }
  };

  // Logic dành cho Admin (Ghi trực tiếp lên Blockchain)
  const handleAdminSubmit = async (formData) => {
    const payload = {
      originId: formData.originId,
      dto: {
        holderName: formData.holderName,
        citizenId: formData.citizenId,
        birthDate: formData.birthDate,
        birthPlace: formData.birthPlace,
        gender: formData.gender,
        ethnicity: formData.ethnicity,
        nationality: formData.nationality,
        Id: "",
        recipientSignatureName: formData.recipientSignatureName,
        notes: formData.notes,
        reason: formData.reason,
        content: formData.content,
        amendmentTimestamp: Math.floor(Date.now() / 1000) 
      }
    };

    try {
      const txHash = await utils.startBulkProcess("diploma_amend", [payload]);
      if (txHash) {
        alert("Điều chỉnh văn bằng thành công!\nTx Hash: " + txHash);
        navigate(-1);
      }
    } catch (error) {
      console.error("Lỗi Admin submit:", error);
      throw error;
    }
  };

  if (loading) return (
    <div className="p-20 text-center">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="uppercase font-black text-slate-400 text-xs tracking-widest">Đang tải dữ liệu gốc...</p>
    </div>
  );

  return (
    <IssueTemplate
      key={dynamicInitialState.originId || "empty"}
      title="Điều chỉnh phụ lục văn bằng"
      subTitle={`Cập nhật thông tin cho ID: ${dynamicInitialState.originId}`}
      initialState={dynamicInitialState}
      fields={fieldsConfig}
      showExcelButton={isAdmin}
      isAdmin={isAdmin}
      onAdminSubmit={handleAdminSubmit}
      onUserSubmit={handleUserSubmit}
    />
  );
};

export default IssueAmend;