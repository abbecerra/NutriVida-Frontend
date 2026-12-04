import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api.js";

const AuthContext = createContext(null);
const CLAVE_STORAGE = "nutrivida-sesion";

function leerSesionGuardada() {
    try {
        const sesion = JSON.parse(
            localStorage.getItem(CLAVE_STORAGE)
        );

        return sesion?.token && sesion?.usuario
            ? sesion
            : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [sesion, setSesion] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const usuario = sesion?.usuario ?? null;

    function guardarSesion(datosSesion) {
        localStorage.setItem(
            CLAVE_STORAGE,
            JSON.stringify(datosSesion)
        );
        setSesion(datosSesion);
    }

    function cerrarSesion() {
        localStorage.removeItem(CLAVE_STORAGE);
        setSesion(null);
        setError("");
    }

    useEffect(() => {
        let activo = true;

        async function verificarPerfil() {
            const guardada = leerSesionGuardada();

            try {
                if (!guardada) {
                    localStorage.removeItem(CLAVE_STORAGE);
                    return;
                }

                const { data } = await api.get("/auth/perfil");
                const perfil = data?.usuario ?? data;

                if (!perfil?.id || !perfil?.rol) {
                    throw new Error("Perfil inválido");
                }

                if (activo) {
                    guardarSesion({
                        token: guardada.token,
                        usuario: perfil,
                    });
                }
            } catch {
                if (activo) {
                    cerrarSesion();
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        verificarPerfil();

        return () => {
            activo = false;
        };
    }, []);

    useEffect(() => {
        const salir = () => cerrarSesion();
        window.addEventListener('nutrivida-expirada', salir);
        return () => window.removeEventListener('nutrivida-expirada', salir);
    }, []);
    async function iniciarSesion(correo, clave) {
        setError("");

        try {
            const { data } = await api.post("/auth/login", {
                correo: correo.trim().toLowerCase(),
                password: clave,
                clave,
            });

            if (!data?.token || !data?.usuario?.id) {
                throw new Error("Respuesta de autenticación inválida");
            }

            guardarSesion({
                token: data.token,
                usuario: data.usuario,
            });

            return true;
        } catch (err) {
            cerrarSesion();

            setError(
                err.response?.data?.mensaje ||
                "No fue posible iniciar sesión."
            );

            return false;
        }
    }

    return (
        <AuthContext.Provider
            value={{
                usuario,
                token: sesion?.token ?? null,
                iniciarSesion,
                actualizarUsuario: datos => guardarSesion({...sesion, usuario: datos}),
                cerrarSesion,
                cargando,
                error,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
