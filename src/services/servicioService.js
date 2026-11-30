import api from "./api.js";

function adaptar(item, tipo) {
    return {
        ...item,
        id: `${tipo}-${item.id}`,
        idBD: item.id,
        titulo: item.nombre,
        tipo: tipo === "planes" ? "Plan nutricional" : "Consulta",
        precio: Number(item.precio),
        duracion: tipo === "planes"
            ? `${item.duracion_dias} días`
            : `${item.duracion_minutos} minutos`,
    };
}

export async function listarServicios() {
    const [servicios, planes] = await Promise.all([
        api.get("/servicios"),
        api.get("/planes")
    ]);

    return [
        ...servicios.data.map(s => adaptar(s, "servicios")),
        ...planes.data.map(p => adaptar(p, "planes"))
    ];
}

export async function obtenerServicio(id) {
    const lista = await listarServicios();
    return lista.find(s => s.id === String(id)) ?? null;
}

export async function crearServicio(datos, tipo = "servicios") {
    const { data } = await api.post(`/${tipo}`, datos);
    return adaptar(data, tipo);
}

export async function actualizarServicio(id, datos) {
    const [tipo, idBD] = String(id).split("-");
    const { data } = await api.put(`/${tipo}/${idBD}`, datos);
    return adaptar(data, tipo);
}

export async function eliminarServicio(id) {
    const [tipo, idBD] = String(id).split("-");
    await api.delete(`/${tipo}/${idBD}`);
}
