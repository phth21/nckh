import axios from "axios";
import {jwtDecode} from "jwt-decode";

const api = axios.create({
  baseURL: "http://localhost:5056/api/",
  timeout: 15000,
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(
  async (config) => {
    let token = localStorage.getItem("accessToken");
    const refresh = localStorage.getItem("refreshToken");

    if (token) {
      const decoded = jwtDecode(token);

      if (Date.now() >= decoded.exp * 1000 && refresh) {
        if (!isRefreshing) {
          isRefreshing = true;
          try {
            const res = await axios.post(
              "http://localhost:5056/api/Account/refresh",
              {
                expiredAccessToken: token,
                refreshToken: refresh,
              }
            );

            token = res.data.accessToken;
            localStorage.setItem("accessToken", token);
            localStorage.setItem("refreshToken", res.data.refreshToken);

            processQueue(null, token);
          } catch (err) {
            processQueue(err, null);
            localStorage.clear();
            window.location.href = "/login";
            return Promise.reject(err);
          } finally {
            isRefreshing = false;
          }
        } else {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then((token) => {
            config.headers.Authorization = `Bearer ${token}`;
            return config;
          });
        }
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(
      `🚀 Sending Request: ${config.method.toUpperCase()} ${config.baseURL}${config.url}`
    );
    console.log("Headers:", config.headers);

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;