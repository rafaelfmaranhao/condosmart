import axios from 'axios'
const api = axios.create({
    baseURL: 'http://192.168.0.103:5000/auth',
    timeout: 10000
})

export default api