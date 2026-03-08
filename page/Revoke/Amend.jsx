import { User, FileText, Fingerprint, Calendar } from "lucide-react";
import React, { useMemo } from "react";
import { useLocation } from "react-router-dom";
import IssueTemplate from "../../components/issueTemplate";
import * as utils from "../../components/utils/utils";

const IssueAmend = () => {
  const location = useLocation();
  const { fullData, selectedPerson } = location.state || {};

  const formatDate = (d) =>
    d ? new Date(d).toISOString().split("T")[0] : "";

  const dynamicInitialState = useMemo(() => {
    return {
      originId: fullData?.id || "",

      holderName: selectedPerson?.HolderName || "",
      citizenId: selectedPerson?.CitizenId || "",
      birthDate: formatDate(selectedPerson?.BirthDate),
      birthPlace: selectedPerson?.BirthPlace || "",
      gender: selectedPerson?.Gender || "",
      ethnicity: selectedPerson?.Ethnicity || "Kinh",
      nationality: selectedPerson?.Nationality || "Việt Nam",
      id: "", 
      recipientSignatureName: selectedPerson?.RecipientSignatureName || "",
      notes: selectedPerson?.Notes || "",
      reason: "Điều chỉnh thông tin văn bằng", 
      content: `Điều chỉnh dựa trên văn bằng cũ có ID: ${fullData?.id || ""}`,
    };
  }, [selectedPerson, fullData]);

  const fieldsConfig = [
    {
      groupTitle: "Xác thực văn bằng gốc",
      icon: <Fingerprint size={16} />,
      items: [
        { name: "originId", label: "ID văn bằng gốc (ReadOnly)", disabled: true },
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
        { name: "id", label: "Số hiệu văn bằng mới (ID)" },
        { name: "recipientSignatureName", label: "Người ký xác nhận" },
        { name: "notes", label: "Ghi chú thêm", type: "textarea", fullWidth: true }
      ]
    }
  ];

  const apiHandleAppendix = async (formData) => {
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
        id: formData.id,
        recipientSignatureName: formData.recipientSignatureName,
        notes: formData.notes,
        reason: formData.reason,
        content: formData.content,
        amendmentTimestamp: Math.floor(Date.now() / 1000) 
      }
    };

    console.log("🚀 Payload gửi về Backend:", payload);

    try {
      const txHash = await utils.startBulkProcess("diploma", [payload]);
      
          if (txHash) {
            alert("Phát hành văn bằng thành công!\nTx Hash: " + txHash);
          }
      
      return new Promise(res => setTimeout(res, 2000)); 
    } catch (error) {
      console.error("Lỗi khi gọi API:", error);
      throw error;
    }
  };

  return (
    <IssueTemplate
      title="Điều chỉnh phụ lục văn bằng"
      subTitle={selectedPerson ? `Đang chỉnh sửa cho: ${selectedPerson.HolderName}` : "Cập nhật phụ lục"}
      initialState={dynamicInitialState}
      fields={fieldsConfig}
      onSubmitApi={apiHandleAppendix}
    />
  );
};

export default IssueAmend;