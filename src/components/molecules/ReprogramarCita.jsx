import { useEffect, useState } from "react";
import {
    listarHorarios,
    reprogramarCita
} from "../../services/citaService.js";
import Boton from "../atoms/Boton.jsx";

function ReprogramarCita({ cita, recargar }) {
    const [abierto, setAbierto] = useState(false);
    const [fecha, setFecha] = useState("");
    const [hora, setHora] = useState("");
    const [horarios, setHorarios] = useState([]);
    const [error, setError] = useState("");
    const [ocupado, setOcupado] = useState(false);
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        let vigente = true;
        setHora("");
        setHorarios([]);
        setError("");
        setCargando(false);

        if (fecha) {
            setCargando(true);

            listarHorarios(cita.nutricionista_id, fecha, cita.servicio_id)
                .then(h => {
                    if (vigente) setHorarios(h);
                })
                .catch(() => {
                    if (vigente) setError("No se pudieron consultar horarios.");
                })
                .finally(() => {
                    if (vigente) setCargando(false);
                });
        }

        return () => { vigente = false; };
    }, [fecha, cita.nutricionista_id]);

    async function guardar(e) {
        e.preventDefault();
        if (ocupado || !fecha || !hora) return;

        setOcupado(true);
        setError("");

        try {
            await reprogramarCita(
                cita.id, `${fecha}T${hora}:00`
            );
            setAbierto(false);
            await recargar();
        } catch (err) {
            setError(err.response?.data?.mensaje ||
                "No se pudo reprogramar.");
        } finally {
            setOcupado(false);
        }
    }

    if (!abierto) {
        return (
            <Boton onClick={() => setAbierto(true)}>
                Reprogramar
            </Boton>
        );
    }

    return (
        <form onSubmit={guardar}>
            <h4>Seleccionar nueva fecha</h4>

            {error && <p role="alert">{error}</p>}

            <label>
                Fecha
                <input type="date" required value={fecha}
                    min={new Intl.DateTimeFormat("sv-SE", {
                        timeZone: "America/Santiago"
                    }).format(new Date())}
                    onChange={e => setFecha(e.target.value)} />
            </label>

            <label>
                Horario
                <select required value={hora} disabled={cargando}
                    onChange={e => setHora(e.target.value)}>
                    <option value="">
                        {cargando ? "Consultando..." : "Seleccionar"}
                    </option>
                    {horarios.map(h => <option key={h}>{h}</option>)}
                </select>
            </label>

            <Boton tipo="submit" disabled={ocupado || cargando}>
                Confirmar cambio
            </Boton>

            <Boton disabled={ocupado}
                onClick={() => setAbierto(false)}>
                Volver
            </Boton>
        </form>
    );
}

export default ReprogramarCita;
