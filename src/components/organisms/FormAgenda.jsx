import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useServicios } from "../../context/ServiciosContext.jsx";
import * as citas from "../../services/citaService.js";
import Boton from "../atoms/Boton.jsx";

function fechaChile() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Santiago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
}

function FormAgenda() {
    const { usuario, cargando: verificando } = useAuth();
    const { servicios, cargando: cargandoCatalogo, error: errorCatalogo } = useServicios();
    const [params] = useSearchParams();

    const [profesionales, setProfesionales] = useState([]);
    const [horarios, setHorarios] = useState([]);
    const [profesional, setProfesional] = useState("");
    const [servicio, setServicio] = useState(params.get("servicio") || "");
    const [fecha, setFecha] = useState("");
    const [hora, setHora] = useState("");
    const [motivo, setMotivo] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [cargandoHoras, setCargandoHoras] = useState(false);
    const [comprobante, setComprobante] = useState(null);

    useEffect(() => {
        citas.listarNutricionistas()
            .then(setProfesionales)
            .catch(() => setError("No se pudieron cargar los profesionales."));
    }, []);

    useEffect(() => {
        let activo = true;
        setHora("");
        setHorarios([]);
        setCargandoHoras(false);

        if (profesional && fecha) {
            setCargandoHoras(true);

            citas.listarHorarios(profesional, fecha, servicio)
                .then(data => {
                    if (activo) setHorarios(data);
                })
                .catch(() => {
                    if (activo) setError("Error al consultar horarios.");
                })
                .finally(() => {
                    if (activo) setCargandoHoras(false);
                });
        }

        return () => { activo = false; };
    }, [profesional, fecha, servicio]);

    async function reservar(e) {
        e.preventDefault();
        if (enviando) return;

        setError("");
        setMensaje("");
        setComprobante(null);

        if (!profesional || !servicio || !fecha || !hora ||
            fecha < fechaChile() || motivo.trim().length < 10) {
            setError("Completa todos los campos. El motivo debe tener al menos 10 caracteres.");
            return;
        }

        setEnviando(true);

        try {
            const cita = await citas.crearCita({
                nutricionista_id: Number(profesional),
                servicio_id: Number(servicio),
                fecha_hora: `${fecha}T${hora}:00`,
                observaciones: motivo.trim()
            });

            setComprobante(cita);
            setMensaje("Reserva registrada correctamente.");
            setHorarios(actuales => actuales.filter(h => h !== hora));
            setHora("");
            setMotivo("");
        } catch (err) {
            setError(err.response?.data?.mensaje || "No se pudo realizar la reserva.");

            if (err.response?.status === 409) {
                setHorarios(actuales => actuales.filter(h => h !== hora));
                setHora("");
            }
        } finally {
            setEnviando(false);
        }
    }

    if (verificando) return <p>Verificando sesión...</p>;

    if (!usuario) {
        return (
            <section>
                <p>Inicia sesión para reservar una consulta.</p>
                <Boton to="/login">Iniciar sesión</Boton>
            </section>
        );
    }

    if (usuario.rol !== "Paciente") {
        return <p>Las reservas están disponibles para pacientes.</p>;
    }

    return (
        <form onSubmit={reservar}>
            {error && <p role="alert">{error}</p>}
            {errorCatalogo && <p role="alert">{errorCatalogo}</p>}
            {mensaje && <p role="status">{mensaje}</p>}

            <label htmlFor="profesional">Nutricionista</label>
            <select id="profesional" required value={profesional}
                onChange={e => setProfesional(e.target.value)}>
                <option value="">Selecciona un profesional</option>
                {profesionales.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
            </select>

            <label htmlFor="servicio">Servicio</label>
            <select id="servicio" required value={servicio}
                disabled={cargandoCatalogo}
                onChange={e => setServicio(e.target.value)}>
                <option value="">Selecciona un servicio</option>
                {servicios.filter(s => s.tipo === "Consulta").map(s => (
                    <option key={s.id} value={s.idBD}>{s.titulo}</option>
                ))}
            </select>

            <label htmlFor="fecha">Fecha</label>
            <input id="fecha" type="date" required min={fechaChile()}
                value={fecha} onChange={e => setFecha(e.target.value)} />

            <label htmlFor="hora">Horario disponible</label>
            <select id="hora" required value={hora}
                disabled={cargandoHoras}
                onChange={e => setHora(e.target.value)}>
                <option value="">
                    {cargandoHoras ? "Consultando..." : "Selecciona una hora"}
                </option>
                {horarios.map(h => <option key={h}>{h}</option>)}
            </select>

            <label htmlFor="motivo">Motivo de consulta</label>
            <textarea id="motivo" required minLength={10} maxLength={1000}
                value={motivo} onChange={e => setMotivo(e.target.value)} />

            <Boton tipo="submit" disabled={enviando || cargandoHoras}>
                {enviando ? "Reservando..." : "Reservar hora"}
            </Boton>

            {comprobante && (
                <section>
                    <h2>Comprobante de reserva</h2>
                    <p>Número de cita: {comprobante.id}</p>
                    <p>Fecha: {String(comprobante.fecha_hora).replace("T", " ").slice(0, 16)}</p>
                    <p>Estado: {comprobante.estado}</p>
                    <Boton to="/panel">Consultar mis citas</Boton>
                </section>
            )}
        </form>
    );
}

export default FormAgenda;
