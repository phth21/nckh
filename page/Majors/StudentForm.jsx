import React, { useState, useEffect } from "react";
import { User, Globe, ShieldCheck } from "lucide-react";
import IssueTemplate from "../../components/issueTemplate"; 
import * as facultyService from "../../services/facultyServices";
import * as auth from "../../services/authServices";

const StudentForm = () => {
  const [faculties, setFaculties] = useState([]);

  useEffect(() => {
    const fetchFaculties = async () => {
      try {
        const res = await facultyService.getFaculty(1, 100, "");
        const data = res?.data?.items || res?.data || res;
        setFaculties(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Lỗi lấy danh sách ngành:", error);
      }
    };
    fetchFaculties();
  }, []);

  const studentInitialState = {
    firstName: "",
    lastName: "",
    citizenId: "",
    email: "",
    
    birthDate: "",
    birthPlace: "",
    gender: "",
    ethnicity: "",
    nationality: "Việt Nam",
    majorId: "", 
  };

  const studentFields = [
    {
      groupTitle: "Thông tin định danh",
      icon: <User size={16} />,
      items: [
        { name: "firstName", label: "Họ và chữ lót", placeholder: "Ví dụ: Nguyễn Văn", required: true },
        { name: "lastName", label: "Tên", placeholder: "Ví dụ: Anh", required: true },
        { name: "citizenId", label: "Số CCCD (10 số)", placeholder: "0123456789", required: true },
        { name: "birthDate", label: "Ngày sinh", type: "date", required: true },
         { name: "email", label: "Địa chỉ mail", placeholder: "Ví dụ: @st.vimaru.edu.vn", fullWidth: true },
      ],
    },
    {
      groupTitle: "Thông tin nhân khẩu & Học vấn",
      icon: <Globe size={16} />,
      items: [
        { 
          name: "majorId", 
          label: "Ngành học", 
          type: "select", 
          placeholder: "-- Chọn ngành học --",
          options: faculties.map(f => f.name), 
        },
        { name: "birthPlace", label: "Nơi sinh", placeholder: "Tỉnh/Thành phố..." },
        { 
          name: "gender", 
          label: "Giới tính", 
          type: "select", 
          options: ["Nam", "Nữ", "Khác", "Nonce"] 
        },
        { name: "ethnicity", label: "Dân tộc", placeholder: "Ví dụ: Kinh" },
        { name: "nationality", label: "Quốc tịch", placeholder: "Ví dụ: Việt Nam", fullWidth: true },
      ],
    },
  ];

  const handleCreateStudent = async (formData) => {
    try {
      console.log("Dữ liệu chuẩn DTO gửi lên Backend:", formData);
      
      await auth.addStudent(formData);
      
      alert("Thành công: Đã thêm thông tin sinh viên vào hệ thống.");
    } catch (error) {
      alert("Lỗi: Không thể lưu dữ liệu sinh viên." + error);
    }
  };

  return (
    <IssueTemplate
      


      title="Hồ sơ Sinh viên"
      subTitle="Đăng ký mới thông tin sinh viên vào sổ cái dữ liệu"
      initialState={studentInitialState}
      fields={studentFields}
      type="5"
      showExcelButton = {true}
      isAdmin = {true}
      onAdminSubmit = {handleCreateStudent}
      onUserSubmit = {null}
    />
  );
};

export default StudentForm;