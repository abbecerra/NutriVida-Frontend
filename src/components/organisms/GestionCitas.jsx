import ReprogramarCita from "../molecules/ReprogramarCita.jsx";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { listarCitas, cambiarEstado } from "../../services/citaService.js";
import Boton from "../atoms/Boton.jsx";

function GestionCitas() {
    const { usuario } = useAuth();
    const [citas, setCitas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [procesando, setProcesando] = useState(null);

    async function cargar() {
        setCargando(true);

        try {
            setCitas(await listarCitas());
        } catch (err) {
            setError(err.response?.data?.mensaje || "Error al cargar citas.");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => { cargar(); }, []);

    async function modificar(id, estado) {
        if (estado === "Cancelada" && !window.confirm("¿Cancelar esta cita?")) return;

        setProcesando(id);
        setError("");

        try {
            await cambiarEstado(id, estado);
            await cargar();
        } catch (err) {
            setError(err.response?.data?.mensaje || "Error al actualizar cita.");
        } finally {
            setProcesando(null);
        }
    }

    return (
        <section>
            <h2>{usuario.rol === "Paciente" ? "Mis citas" : "Agenda de citas"}</h2>

            {error && <p role="alert">{error}</p>}
            {cargando && <p>Cargando citas...</p>}

            {!cargando && citas.length === 0 && <p>No hay citas registradas.</p>}

            {usuario.rol === "Paciente" &&
                <Boton to="/agenda">Reservar nueva hora</Boton>}

            <div className="catalogo-grid">
                {citas.map(cita => (
                    <article className="catalogo-card" key={cita.id}>
                        <h3>{cita.servicio_nombre}</h3>
                        <p>Comprobante N.º {cita.id}</p>
                        <p>Paciente: {cita.paciente_nombre}</p>
                        <p>Profesional: {cita.nutricionista_nombre}</p>
                        <p>Fecha: {cita.fecha_hora.replace("T", " ").slice(0, 16)}</p>
                        <Boton onClick={() => { const blob = new Blob([`NutriVida - Comprobante ${cita.id}\n${cita.servicio_nombre}\n${cita.fecha_hora}\n${cita.estado}`], {type:"text/plain"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=`cita-${cita.id}.txt`; a.click(); URL.revokeObjectURL(url); }}>Descargar comprobante</Boton>
                        <p>Estado: <strong>{cita.estado}</strong></p>

                        {!["Cancelada", "Completada", "Inasistencia"].includes(cita.estado) && (
                            <>
                                {usuario.rol === "Paciente" &&
                                    <ReprogramarCita
                                        cita={cita}
                                        recargar={cargar} />}
                                {usuario.rol !== "Paciente" && (
                                    <>
                                        {cita.estado === "Pendiente" &&
                                            <Boton disabled={procesando === cita.id}
                                                onClick={() => modificar(cita.id, "Confirmada")}>
                                                Confirmar
                                            </Boton>}

                                        <Boton disabled={procesando === cita.id} onClick={() => modificar(cita.id, "Inasistencia")}>Registrar inasistencia</Boton>
                                        {cita.estado === "Confirmada" &&
                                            <Boton disabled={procesando === cita.id}
                                                onClick={() => modificar(cita.id, "Completada")}>
                                                Completar
                                            </Boton>}
                                    </>
                                )}

                                <Boton disabled={procesando === cita.id}
                                    onClick={() => modificar(cita.id, "Cancelada")}>
                                    Cancelar cita
                                </Boton>
                            </>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
}

export default GestionCitas;
