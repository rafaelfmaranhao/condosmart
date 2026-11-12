import { useRouter } from "expo-router";
import MenuPerfil from "@/screens/morador/menu";

export default function MenuProprietario() {
    const router = useRouter();

    return <MenuPerfil onVoltar={() => router.replace("/proprietario/inicio")} />;
}
