import api from "../services/apiConnect"; 


export const send = async (userId, title, message) => {
    const res = await api.post(`Noti/${userId}?tilte=${title}&mess=${message}`);
    return res;
}


export const all = async (title, message) => {
    const res = await api.post(`Noti?tilte=${title}&message=${message}`);
    return res;
}


export const read = async (id) => {
    const res = await api.post(`Noti/mark?notiId=${id}`);
    return res;
}


export const getNoti = async () => {
    const res = await api.get(`Noti`);
    return res;
}


export const getAll = async (page, size) =>{
    const res = await api.get(`Noti/all?page=${page}&size=${size}`);
    return res;
}