import { User, FileText } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import IssueTemplate from "../../components/issueTemplate";
import { ethers } from "ethers";
import * as utils from "../../components/utils/utils";

const Revoke = () => {
  const location = useLocation();
  const { fullData, selectedPerson } = location.state || {};
  const [account, setAccount] = useState(null);

  const formatDate = (d) => (d ? new Date(d).toISOString().split("T")[0] : "");

  const dynamicInitialState = useMemo(() => {
    return {
      _oldId: fullData?.id || "",
      _adjustmentContent: `Điều chỉnh từ văn bằng ID: ${fullData?.id || ""}`,
      holderName: selectedPerson?.HolderName || "",
      citizenId: selectedPerson?.CitizenId || "",
      birthDate: formatDate(selectedPerson?.BirthDate),
      birthPlace: selectedPerson?.BirthPlace || "",
      gender: selectedPerson?.Gender || "",
      ethnicity: selectedPerson?.Ethnicity || "",
      nationality: selectedPerson?.Nationality || "",
      major: selectedPerson?.Major || "",
      graduationYear: selectedPerson?.GraduationYear || "",
      graduationRank: selectedPerson?.GraduationRank || "",
      serialNumber: selectedPerson?.SerialNumber || "",
      Id: "", // Số vào sổ mới
      recipientSignatureName: selectedPerson?.RecipientSignatureName || "",
      notes: selectedPerson?.Notes || "",
      documentHash: fullData?.documentHash || "0x0000000000000000000000000000000000000000000000000000000000000000",
      arweaveId: "",
      issueTimestamp: Math.floor(Date.now() / 1000),
      isValid: true,
      amendmentCount: (Number(fullData?.amendmentCount) || 0) + 1,
    };
  }, [selectedPerson, fullData]);

  const fieldsConfig = [
    {
      groupTitle: "Thông tin điều chỉnh",
      icon: <FileText size={16} />,
      items: [
        { name: "_oldId", label: "ID văn bằng gốc", disabled: true },
        { name: "_adjustmentContent", label: "Nội dung điều chỉnh", type: "textarea", fullWidth: true }
      ]
    },
    {
      groupTitle: "Thông tin cá nhân (Để trống nếu chỉ muốn Thu hồi)",
      icon: <User size={16} />,
      items: [
        { name: "holderName", label: "Họ tên" },
        { name: "citizenId", label: "CCCD" },
        { name: "birthDate", label: "Ngày sinh", type: "date" },
        { name: "birthPlace", label: "Nơi sinh" },
        { name: "gender", label: "Giới tính" },
        { name: "ethnicity", label: "Dân tộc" },
        { name: "nationality", label: "Quốc tịch" },
      ]
    },
    {
      groupTitle: "Thông tin học tập",
      icon: <FileText size={16} />,
      items: [
        { name: "major", label: "Ngành đào tạo" },
        { name: "graduationYear", label: "Năm tốt nghiệp" },
        { name: "graduationRank", label: "Xếp loại" }
      ]
    },
    {
      groupTitle: "Thông tin văn bằng",
      icon: <FileText size={16} />,
      items: [
        { name: "serialNumber", label: "Số hiệu bằng" },
        { name: "Id", label: "Số vào sổ (Mới)" },
        { name: "recipientSignatureName", label: "Người ký bằng" },
        { name: "notes", label: "Ghi chú", type: "textarea", fullWidth: true }
      ]
    }
  ];

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Vui lòng cài đặt MetaMask");
      return null;
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      return accounts[0];
    } catch (err) {
      console.error("Kết nối ví thất bại:", err);
      return null;
    }
  };

 const handleDiplomaSubmit = async (formData) => {
    try {
      let currentAcc = account || (await connectWallet());
      if (!currentAcc) return;

      const oldIdVal = formData._oldId;
      const contentVal = formData._adjustmentContent;

      const first14Fields = [
        "holderName", "citizenId", "birthDate", "birthPlace", 
        "gender", "ethnicity", "nationality", "major", 
        "graduationYear", "graduationRank", "serialNumber", 
        "Id", "recipientSignatureName", "notes"
      ];

      const hasMissingData = first14Fields.some(field => {
        const val = formData[field];
        return val === null || val === undefined || val.toString().trim() === "";
      });

      const docHash = (formData.documentHash && formData.documentHash !== "0x0000000000000000000000000000000000000000000000000000000000000000")
          ? formData.documentHash
          : ethers.keccak256(ethers.toUtf8Bytes(JSON.stringify(formData)));

      const newInfoObj = {
        holderName: formData.holderName || "",
        citizenId: formData.citizenId || "",
        birthDate: formData.birthDate || "",
        birthPlace: formData.birthPlace || "",
        gender: formData.gender || "",
        ethnicity: formData.ethnicity || "",
        nationality: formData.nationality || "",
        major: formData.major || "",
        graduationYear: Number(formData.graduationYear) || 0,
        graduationRank: formData.graduationRank || "",
        serialNumber: formData.serialNumber || "",
        id: hasMissingData ? "none" : (formData.Id || ""), // Chỗ này BE để chữ 'id' viết thường
        recipientSignatureName: formData.recipientSignatureName || "",
        notes: formData.notes || "",
        documentHash: docHash,
        arweaveId: formData.arweaveId || "",
        issueTimestamp: Math.floor(Date.now() / 1000),
        isValid: formData.isValid ?? true,
        amendmentCount: Number(formData.amendmentCount) || 0
      };

      const payload = {
        
            oldId: oldIdVal,
            adjustmentContent: contentVal,
            newInfo: newInfoObj
          
        
      };

      console.log("Payload gửi lên BE:", [payload]);
      console.log(JSON.stringify([payload]));

      const txHash = await utils.startBulkProcess("revoke", [payload]);

      if (txHash) {
        alert("Thao tác thành công!\nTxHash: " + txHash);
      }
    } catch (err) {
      console.error(err);
      alert("Lỗi: " + (err.reason || err.message));
    }
  };

  return (
    <IssueTemplate
      title="Điều chỉnh / Thu hồi văn bằng"
      subTitle={selectedPerson ? `Hồ sơ: ${selectedPerson.HolderName}` : "Xử lý văn bằng gốc"}
      initialState={dynamicInitialState}
      fields={fieldsConfig}
      onSubmitApi={handleDiplomaSubmit}
    />
  );
};

export default Revoke;