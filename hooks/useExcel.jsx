import { useState, useEffect } from "react";

export const useExcel = (initialState, submitApiFn) => {
  // 1. Vẫn khởi tạo với initialState
  const [formData, setFormData] = useState(initialState);
  const [dataList, setDataList] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

useEffect(() => {
  if (initialState) {
    setFormData((prevFormData) => {
      // So sánh dữ liệu cũ (prevFormData) với dữ liệu mới (initialState)
      const isDifferent = JSON.stringify(prevFormData) !== JSON.stringify(initialState);
      
      // Nếu khác thì mới cập nhật, giống thì trả về cái cũ để React không render lại
      return isDifferent ? initialState : prevFormData;
    });
  }
}, [initialState]); // Chỉ phụ thuộc vào initialState, không bị báo lỗi thiếu formData nữa

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSetDataList = (list) => {
    setDataList(list);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Đảm bảo submitApiFn tồn tại trước khi gọi
      if (typeof submitApiFn === 'function') {
        const result = await submitApiFn(formData);
        return { success: true, result };
      }
      console.warn("Chưa truyền hàm submitApiFn vào useExcel");
      return { success: false, error: "Missing submit function" };
    } catch (error) {
      return { success: false, error };
    } finally {
      setIsSubmitting(false);
    }
  };

  return { 
    formData, 
    setFormData, 
    dataList, 
    handleSetDataList, 
    isSubmitting, 
    handleChange, 
    handleSubmit 
  };
};