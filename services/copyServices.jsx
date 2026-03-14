import api from "../services/apiConnect";



export const issueCopyByUser = async (id, note) => {
   
    const res= await api.post(`Contract/user/copy/issue?diplomaId=${id}&notes=${note}`);
    return res;
}

export const issueCopyByAdmin = async (id, idCreate, note) => {
   
    const res= await api.post(`Contract/admin/copy/issue?id=${id}&isCreate=${idCreate}&notes=${note}`);
    return res;
}


export const mutilCopy = async (dtos) =>{
    const res = await api.post(`Contract/copy/issue/mutil`, dtos);
    return res;
}

export const getCopies = async (page,size,search,filter) => {
    const res = await api.get(`Contract/copy?page=${page}&size=${size}&search=${search}&filter=${filter}`);
    return res;
}


export const getCopyId = async (id) => {
    const res = await api.get(`Contract/copy/${id}`);
    return res;
}