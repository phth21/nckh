import api from "../services/apiConnect"; 

export const calldata = async (diplomaDto) =>{
    const res = await api.post(`/diploma/calldata`, diplomaDto); 
    return res;
};





export const getDiplomas = async (page,size,search,filter,sort) => {
    const res = await api.get(`/Contract/diploma?page=${page}&size=${size}&search=${search}&filter=${filter}&sort=${sort}`);
    return res;
}


export const showDiploma = async (id) => {
   try {
        const response = await api.post(`/Contract/pdf?id=${id}`, {}, { 
            responseType: 'blob', // BẮT BUỘC: Để nhận dữ liệu nhị phân
            headers: {
                'Accept': 'application/pdf'
            }
        });
        return response.data; // Trả về đối tượng Blob
    } catch (error) {
        console.error("Service Error:", error);
        throw error;
    }
}




export const getById = async (id) =>{
    const res = await api.get(`Contract/diploma/${id}`);
    return res;

}




export const verify = async (data) =>{
    const res = await api.post (   `Diploma/verify`, data);
    return res;
}