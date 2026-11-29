import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api.js";
import { usuarios as usuariosPrueba } from "../data/usuarios.js";

const AuthContext = createContext(null);

const CLAVE_STORAGE = "nutrivida-sesion";

function leerSesionGuardada() {
    try {
        const guardado = localStorage.getItem(CLAVE_STORAGE);
        return guardado ? JSON.parse(guardado) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [sesion, setSesion] = useState(leerSesionGuardada);
    const usuario = sesion?.usuario ?? null;

    function guardarSesion(datosSesion) {
        setSesion(datosSesion);
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(datosSesion));
    }

    useEffect(() => {
        let activo = true;

        async function verificarPerfil() {
            if (!sesion?.token) return;
            try {
                const { data } = await api.get("/auth/perfil");
                const perfil = data?.usuario ?? data;
                if (activo && perfil && (perfil.correo || perfil.nombre)) {
                    guardarSesion({ ...sesion, usuario: { ...sesion.usuario, ...perfil } });
                }
            } catch {
                // Conservar sesion local si falla la verificacion
            }
        }

        verificarPerfil();
        return () => {
            activo = false;
        };
    }, []);

    async function iniciarSesion(correo, clave) {
        const correoLimpio = correo.trim().toLowerCase();

        try {
            const { data } = await api.post("/auth/login", {
                correo: correoLimpio,
                password: clave,
                clave,
            });

            const token = data?.token ?? null;
            const datosUsuario = data?.usuario ?? {
                id: data?.id,
                nombre: data?.nombre,
                correo: data?.correo ?? correoLimpio,
                rol: data?.rol,
            };

            if (datosUsuario && (datosUsuario.correo || token)) {
                guardarSesion({ token, usuario: datosUsuario });
                return true;
            }
        } catch {
            // Respaldo local para pruebas sin backend levantado
        }

        const encontrado = usuariosPrueba.find(
            (u) => u.correo === correoLimpio && u.clave === clave
        );

        if (!encontrado) {
            return false;
        }

        const { clave: _omitida, ...datosUsuario } = encontrado;
        guardarSesion({ token: null, usuario: datosUsuario });
        return true;
    }

    function cerrarSesion() {
        setSesion(null);
        localStorage.removeItem(CLAVE_STORAGE);
    }

    return (
        <AuthContext.Provider
            value={{ usuario, token: sesion?.token ?? null, iniciarSesion, cerrarSesion }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
} 