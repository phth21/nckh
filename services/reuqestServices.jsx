


import api from "../services/apiConnect"; 

export const getAll = async (page, size) =>{
    const res = await api.post(`Request/all?page=${page}&size=${size}`); 
    return res;
};


export const getAllByAdmin = async (page, size,search, type, status, sort) =>{
    const res = await api.post(`Request/admin/all?page=${page}&size=${size}&search=${search}&type=${type}&status=${status}&sort=${sort}`); 
    return res;
};



export const getRequestInfor = async (id) =>{
    const res = await api.get(`Request/${id}`);
    return res;
}



export const rejectRequest = async (id, note) => {
    const res = await api.post(`Request/reject?requestId=${id}&note=${note}`);
    return res;
}