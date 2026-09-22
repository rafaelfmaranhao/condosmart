import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
export async function salvarTokens(
    accessToken: string,
    refreshToken: string
){  
    if (Platform.OS === 'web') {
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('refreshToken', refreshToken)
        return
    }
    await SecureStore.setItemAsync(
        'accessToken',
        accessToken
    )
    await SecureStore.setItemAsync(
        'refreshToken',
        refreshToken
    )
}
export async function getAccessToken(){
    if (Platform.OS === 'web') {
        return localStorage.getItem('accessToken')
    }
    return await SecureStore.getItemAsync(
        'accessToken'
    )
}
export async function getRefreshToken(){
    if (Platform.OS === 'web') {
        return localStorage.getItem('refreshToken')
    }
    return await SecureStore.getItemAsync(
        'refreshToken'
    )
}
export async function limparTokens(){
    if (Platform.OS === 'web') {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        return
    }
    await SecureStore.deleteItemAsync(
        'accessToken'
    )
    await SecureStore.deleteItemAsync(
        'refreshToken'
    )
}