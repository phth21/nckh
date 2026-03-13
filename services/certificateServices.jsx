import api from "../services/apiConnect"; 


export const issue = async (dto, file) => {
    const data = new FormData();
    
    data.append('file', file); 
    
    Object.keys(dto).forEach(key => {
        if (dto[key] !== null && dto[key] !== undefined) {
            data.append(key, dto[key]);
        }
    });

    const response = await api.post('Certi/user/issue', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};


export const update = async (dto, file) => {
    const params = new URLSearchParams();
    if (dto.requestId) params.append('RequestId', dto.requestId);
    if (dto.type)      params.append('Type', dto.type);
    if (dto.notes)     params.append('Notes', dto.notes);

    const data = new FormData();
    if (file) {
        data.append('file', file);
    }

    const response = await api.post(`Certi/admin/issue?${params.toString()}`, data, {
        headers: { 
            'Content-Type': 'multipart/form-data' 
        }
    });

    return response.data;
}