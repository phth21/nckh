import React from 'react';
import axios from "axios";

// const api = axios.create({
//     baseURL: "http://localhost:5056/api/",
//     timeout: 15000,
//     headers:{
//         "Content-type":"application/json"

//     }
// });
// api.interceptors.request.use(config => {
//     const fullUrl = `${config.baseURL}${config.url}`;
//     console.log(" Calling API:", fullUrl, "with params:", config.params);
//     return config;
// });


// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("accessToken");
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });


const api = axios.create({
    baseURL: "http://localhost:5056/api/",
    timeout: 15000,
});

api.interceptors.request.use(
    (config) => {
        // 1. Lấy token - KIỂM TRA CHÍNH XÁC TÊN KEY TRONG LOCALSTORAGE
        // Trong log bạn dùng 'accessToken', hãy chắc chắn lúc đăng nhập bạn lưu đúng tên này
        const token = localStorage.getItem("accessToken"); 

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // 2. Log để kiểm tra (Debug)
        console.log(`🚀 Sending Request: ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
        console.log("Headers:", config.headers);

        return config; // BẮT BUỘC phải return config
    },
    (error) => {
        return Promise.reject(error);
    }
);
export default api;