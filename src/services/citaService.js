import api from "./api.js";

export async function listarNutricionistas() {
    return (await api.get("/nutricionistas")).data;
}

export async function listarHorarios(id, fecha, servicio_id) {
    const { data } = await api.get(`/nutricionistas/${id}/horarios`, {
        params: { fecha, servicio_id }
    });
    return data.horarios;
}

export async function crearCita(datos) {
    return (await api.post("/citas", datos)).data;
}

export async function listarCitas() {
    return (await api.get("/citas")).data;
}

export async function cambiarEstado(id, estado) {
    return (await api.patch(`/citas/${id}/estado`, { estado })).data;
}

export async function reprogramarCita(id, fecha_hora) {
    return (await api.patch(
        `/citas/${id}/reprogramar`,
        { fecha_hora }
    )).data;
}
