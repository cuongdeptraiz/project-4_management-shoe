import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
const TOKEN_KEY = 'auth_token';

class ApiClient {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: API_URL,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Request interceptor để thêm token
        this.client.interceptors.request.use(
            (config) => {
                const token = Cookies.get(TOKEN_KEY);
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => Promise.reject(error),
        );

        // Response interceptor để xử lý lỗi chung
        this.client.interceptors.response.use(
            (response) => response.data,
            (error) => {
                if (error.response) {
                    // Server trả về response với lỗi
                    const message = error.response.data?.error || 'Something went wrong';
                    return Promise.reject(new Error(message));
                } else if (error.request) {
                    // Request đã được gửi nhưng không nhận được response
                    return Promise.reject(new Error('No response from server'));
                } else {
                    // Lỗi khác
                    return Promise.reject(error);
                }
            },
        );
    }

    async get<T>(url: string, config?: AxiosRequestConfig) {
        return this.client.get<any, T>(url, config);
    }

    async post<T>(url: string, data?: any, config?: AxiosRequestConfig) {
        return this.client.post<any, T>(url, data, config);
    }

    async put<T>(url: string, data?: any, config?: AxiosRequestConfig) {
        return this.client.put<any, T>(url, data, config);
    }

    async delete<T>(url: string, config?: AxiosRequestConfig) {
        return this.client.delete<any, T>(url, config);
    }

    async upload<T>(url: string, formData: FormData, config?: AxiosRequestConfig) {
        return this.client.post<any, T>(url, formData, {
            ...config,
            headers: {
                'Content-Type': 'multipart/form-data',
                ...config?.headers,
            },
        });
    }

    getToken() {
        return Cookies.get(TOKEN_KEY);
    }
}

export const apiClient = new ApiClient();
export { TOKEN_KEY };
