/* eslint-disable no-unused-vars */
import { User, BookOpen } from "lucide-react";
import React, { useState, useEffect } from 'react';
import { ethers } from "ethers";
import IssueTemplate from "../../components/issueTemplate";
import * as utils from "../../components/utils/utils";
import { verify } from "../../services/diplomaServices";
import { getInfor } from "../../services/authServices";
import { useSearchParams } from "react-router-dom";

const IssueDiploma = () => {
  const [account, setAccount] = useState(null);
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  const [initialState, setInitialState] = useState({
    holderName: "",
    citizenId: "",
    birthDate: "",
    birthPlace: "",
    gender: "Nam",
    ethnicity: "Kinh",
    nationality: "Việt Nam",
    major: "",
    graduationYear: new Date().getFullYear(),
    graduationRank: "Khá",
    recipientSignatureName: "",
    notes: "",
    mail: ""
  });

  const diplomaPage = 1;
  const certPage = 1;
  const size = 1;

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return;
      try {
        const res = await getInfor(id, diplomaPage, certPage, size);
        const apiData = res.data || res;
        const user = apiData.users?.[0];

        if (user) {
          setInitialState((prev) => ({
            ...prev,
            holderName: `${user.lastName || ""} ${user.firstName || ""}`.trim(),
            citizenId: user.citizenId || "",
            birthDate: user.birthDate ? user.birthDate.split("T")[0] : "",
            birthPlace: user.birthPlace || "",
            gender: user.gender || "Nam",
            ethnicity: user.ethnicity || "Kinh",
            nationality: user.nationality || "Việt Nam",
            mail: user.email || ""
          }));
        }
      } catch (err) {
        console.error("Lỗi load user:", err);
      }
    };

    fetchUser();
  }, [id]);

  const fieldsConfig = [
    {
      groupTitle: "Thông tin cá nhân người học",
      icon: <User size={16} />,
      items: [
        { name: "holderName", label: "Họ và tên *", placeholder: "Nguyễn Văn A" },
        { name: "citizenId", label: "Số CCCD/Passport *", placeholder: "031..." },
        { name: "mail", label: "Mail*", placeholder: "@gmail.com" },
        { name: "birthDate", label: "Ngày sinh *", type: "date" },
        { name: "birthPlace", label: "Nơi sinh", placeholder: "Hải Phòng" },
        { name: "gender", label: "Giới tính", type: "select", options: ["Nam", "Nữ", "Khác"] },
        { name: "ethnicity", label: "Dân tộc", placeholder: "Kinh" },
        { name: "nationality", label: "Quốc tịch", placeholder: "Việt Nam" },
      ]
    },
    {
      groupTitle: "Thông tin tốt nghiệp",
      icon: <BookOpen size={16} />,
      items: [
        { name: "major", label: "Ngành đào tạo *", type: "select", placeholder: "-- Chọn ngành --" },
        { name: "graduationYear", label: "Năm tốt nghiệp *", type: "number" },
        { name: "graduationRank", label: "Xếp loại", type: "select", options: ["Xuất sắc", "Giỏi", "Khá", "Trung bình"] },
        { name: "recipientSignatureName", label: "Người nhận bằng", placeholder: "Tên người ký nhận bằng" },
        { name: "notes", label: "Ghi chú", type: "textarea", fullWidth: true },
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
      const connectedAcc = accounts[0];
      setAccount(connectedAcc);
      return connectedAcc;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleDiplomaSubmit = async (formData) => {
    try {
      // const check = await verify([formData]);
      // if (!check) {
      //   alert("Hãy nhập chính xác thông tin");
      //   return;
      // }

      let currentAcc = account;
      if (!currentAcc) {
        currentAcc = await connectWallet();
        if (!currentAcc) return;
      }

      const finalData = {
        holderName: formData.holderName,
        citizenId: formData.citizenId,
        birthDate: formData.birthDate,
        birthPlace: formData.birthPlace,
        gender: formData.gender,
        ethnicity: formData.ethnicity,
        nationality: formData.nationality,
        major: formData.major,
        graduationYear: Number(formData.graduationYear),
        graduationRank: formData.graduationRank,
        recipientSignatureName: formData.recipientSignatureName,
        notes: formData.notes,
      };

      const txHash = await utils.sign("diploma", finalData);

      if (txHash) {
        alert("Phát hành văn bằng thành công!\nTx Hash: " + txHash);
      }

    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra: " + (err.reason || err.message));
    }
  };

  return (
    <div>
      {account && (
        <div className="text-right p-2 text-sm text-gray-500">
          Ví hiện tại:{" "}
          <span className="font-mono text-blue-600">
            {account.substring(0, 6)}...{account.slice(-4)}
          </span>
        </div>
      )}

      <IssueTemplate
        title="Quản lý Sổ gốc & Cấp văn bằng"
        subTitle="Dữ liệu sẽ được ký xác thực bởi ví MetaMask của bạn"
        initialState={initialState}
        fields={fieldsConfig}
        type="0"
        showExcelButton={true}
        isAdmin={true}
        onAdminSubmit={handleDiplomaSubmit}
        onUserSubmit={null}
      />
    </div>
  );
};

export default IssueDiploma;