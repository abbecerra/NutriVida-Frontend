import api from "./api.js";

function normalizarLista(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.usuarios)) return data.usuarios;
    if (Array.isArray(data?.data)) return data.data;
    return [];
}
 
function normalizarUsuario(data) {
    return data?.usuario ?? data?.data ?? data;
}

export async function listarUsuarios() {
    const { data } = await api.get("/usuarios");
    return normalizarLista(data);
}

export async function obtenerUsuario(id) {
    const { data } = await api.get(`/usuarios/${id}`);
    return normalizarUsuario(data);
}

export async function crearUsuario(datos) {
    const payload = {
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim().toLowerCase(),
        password: datos.password,
        rol: datos.rol,
        activo: datos.activo ?? true,
    };
    const { data } = await api.post("/usuarios", payload);
    return normalizarUsuario(data);
}

export async function actualizarUsuario(id, cambios) {
    const payload = { ...cambios };
    if (!payload.password) {
        delete payload.password;
    }
    const { data } = await api.put(`/usuarios/${id}`, payload);
    return normalizarUsuario(data);
}

export async function eliminarUsuario(id) {
    const { data } = await api.delete(`/usuarios/${id}`);
    return data;
}