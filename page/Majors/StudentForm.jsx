import React, { useState, useEffect } from "react";
import { User, Globe } from "lucide-react";
import IssueTemplate from "../../components/issueTemplate";
import * as facultyService from "../../services/facultyServices";
import * as auth from "../../services/authServices";
import { useSearchParams, useNavigate } from "react-router-dom";

const StudentForm = () => {
  const [faculties, setFaculties] = useState([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const name = searchParams.get("name");
  const id = searchParams.get("facultyId");

  useEffect(() => {
    if (!id) {
      alert("Thiếu thông tin ngành!");
      navigate("/admin/faculty");
    }
  }, [id, navigate]);

  useEffect(() => {
    const fetchFaculties = async () => {
      try {
        const res = await facultyService.getFaculty(1, 100, "");
        const data = res?.data?.items || res?.data || res;
        setFaculties(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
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
    majorId: name,
  };

  const studentFields = [
    {
      groupTitle: "Thông tin định danh",
      icon: <User size={16} />,
      items: [
        { name: "firstName", label: "Họ và chữ lót", required: true },
        { name: "lastName", label: "Tên", required: true },
        { name: "citizenId", label: "Số CCCD (10 số)", required: true },
        { name: "birthDate", label: "Ngày sinh", type: "date", required: true },
        { name: "email", label: "Địa chỉ mail", fullWidth: true },
      ],
    },
    {
      groupTitle: "Thông tin nhân khẩu & Học vấn",
      icon: <Globe size={16} />,
      items: [
        // {
        //   name: "majorId",
        //   label: "Ngành học",
        //   type: "select",
        //   options: [{ label: name || "Không xác định", value: id }],
        //   disabled: true,
        // },
         { name: "majorId", label: "Ngành học", value: id, disabled: true },
        { name: "birthPlace", label: "Nơi sinh" },
        {
          name: "gender",
          label: "Giới tính",
          type: "select",
          options: ["Nam", "Nữ", "Khác"],
        },
        { name: "ethnicity", label: "Dân tộc" },
        { name: "nationality", label: "Quốc tịch", fullWidth: true },
      ],
    },
  ];

  const handleCreateStudent = async (formData) => {
    try {
      if (!/^\d{10}$/.test(formData.citizenId)) {
        alert("CCCD phải là 10 chữ số");
        return;
      }

      if (formData.email && !formData.email.endsWith("@st.vimaru.edu.vn")) {
        alert("Email phải thuộc domain @st.vimaru.edu.vn");
        return;
      }

      await auth.addStudent(formData);
      alert("Thành công: Đã thêm sinh viên!");
      navigate("/admin/student");
    } catch (error) {
      console.error(error);
      alert("Lỗi: Không thể lưu dữ liệu sinh viên.");
    }
  };

  return (
    <IssueTemplate
      title="Hồ sơ Sinh viên"
      subTitle="Đăng ký mới thông tin sinh viên vào hệ thống"
      initialState={studentInitialState}
      fields={studentFields}
      type="5"
      showExcelButton={true}
      isAdmin={true}
      onAdminSubmit={handleCreateStudent}
      onUserSubmit={null}
    />
  );
};

export default StudentForm;