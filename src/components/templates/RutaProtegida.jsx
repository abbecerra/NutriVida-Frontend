import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

function RutaProtegida({ children, roles }) {
    const { usuario, token, cargando } = useAuth();

    if (cargando) {
        return <p>Verificando sesión...</p>;
    }

    if (!usuario || !token) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(usuario.rol)) {
        return <Navigate to="/panel" replace />;
    }

    return children;
}

export default RutaProtegida;
