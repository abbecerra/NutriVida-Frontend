import { createContext, useContext, useEffect, useState } from "react";
import * as servicioService from "../services/servicioService.js";

const ServiciosContext = createContext(null);

export function ServiciosProvider({ children }) {
    const [servicios, setServicios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    async function recargar() {
        setCargando(true);
        setError("");

        try {
            setServicios(await servicioService.listarServicios());
        } catch {
            setError("No se pudo cargar el catálogo.");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        recargar();
    }, []);

    async function crear(datos, tipo) {
        const nuevo = await servicioService.crearServicio(datos, tipo);
        await recargar();
        return nuevo;
    }

    async function actualizar(id, datos) {
        const actualizado = await servicioService.actualizarServicio(id, datos);
        await recargar();
        return actualizado;
    }

    async function eliminar(id) {
        await servicioService.eliminarServicio(id);
        await recargar();
    }

    function obtener(id) {
        return servicios.find(s => s.id === String(id)) ?? null;
    }

    return (
        <ServiciosContext.Provider value={{
            servicios, crear, actualizar, eliminar,
            obtener, recargar, cargando, error
        }}>
            {children}
        </ServiciosContext.Provider>
    );
}

export function useServicios() {
    return useContext(ServiciosContext);
}
