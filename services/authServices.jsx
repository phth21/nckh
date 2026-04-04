import api from "../services/apiConnect"; 


export const login = async (loginDto)  => {
    const res = await api.post(`Account/login`,loginDto);
    return res;
};



export const getInfor = async(id, page,size) =>{
    const res = await api.get(`Account/infor?userId=${id}&page=${page}&size=${size}`);
    return res;
} 


export const getAll = async (page, size) => {
    const res = await api.get(`Account/all?page=${page}&size=${size}`);
    return res;
}



export const getWalletFromDB = async (mail, check, pass, wallet) => {
    const res = await api.put("Account/update", {
        mail: mail,
        isCheck: check,
        password: pass,
        wallet: wallet
    });
    return res.data;
};


export const addStudent = async (formData) => {
    alert("jztr");
    console.log(JSON.stringify([formData]));
    const res = await api.post ("Account/seed",[formData]);
    return res;
}