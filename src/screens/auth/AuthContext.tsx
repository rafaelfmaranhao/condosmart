import React, {createContext, useContext, useState, useEffect} from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserData{
    usuarioId: string;
    condominioId: string;
    nome: string;
}

interface AuthContextData {
  usuario: UserData | null;
  loadingAuth: boolean;
  login: (dadosLogin: UserData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [usuario, setUsuario] = useState<UserData | null>(null);
    const [loadingAuth, setLoadingAuth] = useState(true);

    useEffect(() => {
        async function carregarDadosSalvos() {
        try {
            const dadosArmazenados = await AsyncStorage.getItem('@app_condominio:user');
            if (dadosArmazenados) {
            setUsuario(JSON.parse(dadosArmazenados));
            }
        } catch (error) {
            console.error('Erro ao carregar dados do armazenamento', error);
        } finally {
            setLoadingAuth(false);
        }
        }

        carregarDadosSalvos();
    }, []);

    const login = async (dadosLogin: UserData) => {
        setUsuario(dadosLogin);
        await AsyncStorage.setItem('@app_condominio:user', JSON.stringify(dadosLogin));
        
    };

    
    const logout = async () => {
        setUsuario(null);
        await AsyncStorage.removeItem('@app_condominio:user');
    };

    return (
        <AuthContext.Provider value={{ usuario, loadingAuth, login, logout }}>
        {children}
        </AuthContext.Provider>
    );
};
export const useAuth = () => useContext(AuthContext);
