import api from "./api.js";

export const pacientes = async () =>
    (await api.get("/clinica/pacientes")).data;

export const seguimiento = async id =>
    (await api.get(`/clinica/pacientes/${id}`)).data;

export const guardarFicha = async (id, datos) =>
    (await api.put(`/clinica/pacientes/${id}/ficha`, datos)).data;

export const registrarMedicion = async (id, datos) =>
    (await api.post(`/clinica/fichas/${id}/mediciones`, datos)).data;

export const registrarPlan = async (id, datos) =>
    (await api.post(`/clinica/fichas/${id}/planes`, datos)).data;
