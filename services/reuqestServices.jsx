


import api from "../services/apiConnect"; 

export const getAll = async (page, size) =>{
    const res = await api.post(`Request/all?page=${page}&size=${size}`); 
    return res;
};

