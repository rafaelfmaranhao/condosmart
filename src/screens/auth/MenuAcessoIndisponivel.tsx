import { Redirect, useRouter } from "expo-router";
import MenuPerfil from "@/screens/morador/menu";
import { useAuth } from "@/screens/auth/AuthContext";
import { destinoContexto } from "@/utils/contextoAtivo";

export default function MenuAcessoIndisponivel() {
    const { usuario } = useAuth();
    const router = useRouter();

    if (!usuario || destinoContexto(usuario) !== "/auth/contexto-indisponivel") return <Redirect href={destinoContexto(usuario)} />;

    return <MenuPerfil onVoltar={() => router.replace("/auth/contexto-indisponivel")} />;
}
