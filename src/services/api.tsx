import axios, {
    AxiosError,
    InternalAxiosRequestConfig
} from 'axios'
import {
    getAccessToken,
    getRefreshToken,
    salvarTokens,
    limparTokens
} from './authStorage'

type CustomAxiosRequestConfig =
    InternalAxiosRequestConfig & {
        _retry?: boolean
    }

const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.0.108:5000'

const api = axios.create({
    baseURL: apiUrl,
    timeout: 10000
})
 
api.interceptors.request.use(
    async (config) => {

        const token = await getAccessToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },

    (erro) => {
        return Promise.reject(erro)
    }
)

api.interceptors.response.use((response) => {
    return response
},
    async (error) => {
       
        if (error.response?.status !== 401) {
            return Promise.reject(error)
        }
        const config = error.config as CustomAxiosRequestConfig
        if (config._retry) {
            await limparTokens()
            return Promise.reject(error)
        }

        config._retry = true

        const refreshToken = await getRefreshToken();

        if (!refreshToken) {
            await limparTokens()
            return Promise.reject(error)
        }

        try {
            const response = await axios.post(
                `${apiUrl}/auth/refresh`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${refreshToken}`
                    }
                }
            )
            const novoAccessToken = response.data.access_token;
            const novoRefreshToken = response.data.refresh_token;

            await salvarTokens(novoAccessToken, novoRefreshToken);
            config.headers.Authorization = `Bearer ${novoAccessToken}`;

            return api.request(config)
        } catch (refreshError) {
            await limparTokens();
            return Promise.reject(refreshError)
        }
    }

)

export default api
// Adicione essa linha em services/api.ts
console.log("URL da API em uso:", api.defaults.baseURL);