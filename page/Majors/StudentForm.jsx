import React, { useState, useEffect } from "react";
import { User, Globe, ShieldCheck } from "lucide-react";
import IssueTemplate from "../../components/issueTemplate"; 
import * as facultyService from "../../services/facultyServices";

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
    FirstName: "",
    LastName: "",
    CitizenId: "",
    BirthDate: "",
    BirthPlace: "",
    Gender: "",
    Ethnicity: "",
    Nationality: "Việt Nam",
    MajorId: "", // Thêm MajorId để lấy từ list Faculty
  };

  const studentFields = [
    {
      groupTitle: "Thông tin định danh",
      icon: <User size={16} />,
      items: [
        { name: "FirstName", label: "Họ và chữ lót", placeholder: "Ví dụ: Nguyễn Văn", required: true },
        { name: "LastName", label: "Tên", placeholder: "Ví dụ: Anh", required: true },
        { name: "CitizenId", label: "Số CCCD (10 số)", placeholder: "0123456789", required: true },
        { name: "BirthDate", label: "Ngày sinh", type: "date", required: true },
      ],
    },
    {
      groupTitle: "Thông tin nhân khẩu & Học vấn",
      icon: <Globe size={16} />,
      items: [
        { 
          name: "MajorId", 
          label: "Ngành học", 
          type: "select", 
          placeholder: "-- Chọn ngành học --",
          options: faculties.map(f => f.name), // Lấy tên hiển thị
        },
        { name: "BirthPlace", label: "Nơi sinh", placeholder: "Tỉnh/Thành phố..." },
        { 
          name: "Gender", 
          label: "Giới tính", 
          type: "select", 
          options: ["Nam", "Nữ", "Khác", "Nonce"] 
        },
        { name: "Ethnicity", label: "Dân tộc", placeholder: "Ví dụ: Kinh" },
        { name: "Nationality", label: "Quốc tịch", placeholder: "Ví dụ: Việt Nam" },
      ],
    },
  ];

  const handleCreateStudent = async (formData) => {
    try {
      console.log("Dữ liệu chuẩn DTO gửi lên Backend:", formData);
      
      // Thực hiện gọi API chèn Student tại đây
      // await studentService.insert(formData);
      
      alert("Thành công: Đã thêm thông tin sinh viên vào hệ thống.");
    } catch (error) {
      alert("Lỗi: Không thể lưu dữ liệu sinh viên.");
    }
  };

  return (
    <IssueTemplate
      title="Hồ sơ Sinh viên"
      subTitle="Đăng ký mới thông tin sinh viên vào sổ cái dữ liệu"
      initialState={studentInitialState}
      fields={studentFields}
    //   processType="student" // Khớp với key trong templateConfig của HandleExcel
      type="5"
      onSubmitApi={handleCreateStudent}
    />
  );
};

export default StudentForm;