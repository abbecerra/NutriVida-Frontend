import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import * as api from "../../services/clinicaService.js";
import Boton from "../atoms/Boton.jsx";

const fichaInicial = {
    antecedentes: "",
    alergias: "",
    diagnostico: "",
    objetivo: "",
    observaciones: ""
};

const medicionInicial = {
    peso: "", altura: "", cintura: ""
};

const planInicial = {
    titulo: "",
    desayuno: "",
    almuerzo: "",
    once: "",
    cena: "",
    recomendaciones: "",
    fecha_termino: ""
};

const etiquetas = {
    diagnostico: "Diagnóstico",
    titulo: "Título",
    fecha_termino: "Fecha de término",
    peso: "Peso (kg)",
    altura: "Altura (cm)",
    cintura: "Cintura (cm)"
};

function Campos({ datos, cambiar, numericos = false }) {
    return Object.entries(datos).map(([campo, valor]) => (
        <label key={campo}>
            {etiquetas[campo] || campo}
            {numericos || campo === "fecha_termino" || campo === "titulo" ? (
                <input
                    type={numericos ? "number" :
                        campo === "fecha_termino" ? "date" : "text"}
                    step={numericos ? "0.01" : undefined}
                    min={numericos ? "0.01" : undefined}
                    required
                    value={valor}
                    onChange={e => cambiar(d => ({
                        ...d, [campo]: e.target.value
                    }))}
                />
            ) : (
                <textarea value={valor}
                    onChange={e => cambiar(d => ({
                        ...d, [campo]: e.target.value
                    }))} />
            )}
        </label>
    ));
}

function GraficoPeso({ mediciones }) {
    if (!mediciones.length) return null;

    const pesos = mediciones.map(m => Number(m.peso));
    const min = Math.min(...pesos) - 1;
    const max = Math.max(...pesos) + 1;

    const puntos = pesos.map((peso, i) => [
        45 + i * 310 / Math.max(pesos.length - 1, 1),
        165 - (peso - min) * 135 / (max - min)
    ]);

    return (
        <section>
            <h3>Evolución del peso</h3>
            <svg viewBox="0 0 380 200" width="100%"
                role="img" aria-label="Gráfico de evolución del peso">
                <path d="M45 20 V165 H360"
                    fill="none" stroke="currentColor" />
                <polyline
                    points={puntos.map(p => p.join(",")).join(" ")}
                    fill="none" stroke="#32865b" strokeWidth="3" />
                {puntos.map(([x,y], i) => (
                    <g key={i}>
                        <circle cx={x} cy={y} r="4" fill="#32865b" />
                        <text x={x} y={y-9} fontSize="10"
                            textAnchor="middle" fill="currentColor">
                            {pesos[i]} kg
                        </text>
                    </g>
                ))}
            </svg>
        </section>
    );
}

function ModuloClinico() {
    const { usuario } = useAuth();
    const profesional = usuario.rol === "Nutricionista";

    const [lista, setLista] = useState([]);
    const [paciente, setPaciente] = useState(
        profesional ? "" : String(usuario.id)
    );

    const [datos, setDatos] = useState({
        fichas: [], mediciones: [], planes: []
    });

    const [ficha, setFicha] = useState(fichaInicial);
    const [medicion, setMedicion] = useState(medicionInicial);
    const [plan, setPlan] = useState(planInicial);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);
    const [ocupado, setOcupado] = useState(false);

    function aplicar(resultado) {
        setDatos(resultado);

        const actual = resultado.fichas[0];

        setFicha(Object.fromEntries(
            Object.keys(fichaInicial).map(c => [c, actual?.[c] || ""])
        ));
    }

    useEffect(() => {
        if (profesional) {
            api.pacientes().then(setLista)
                .catch(() => setError("No se pudieron cargar los pacientes."));
        }
    }, [profesional]);

    useEffect(() => {
        let vigente = true;

        setDatos({ fichas: [], mediciones: [], planes: [] });
        setFicha(fichaInicial);
        setMedicion(medicionInicial);
        setPlan(planInicial);
        setError("");
        setMensaje("");

        if (paciente) {
            setCargando(true);

            api.seguimiento(paciente)
                .then(r => { if (vigente) aplicar(r); })
                .catch(() => {
                    if (vigente) setError("Error al cargar seguimiento.");
                })
                .finally(() => {
                    if (vigente) setCargando(false);
                });
        } else {
            setCargando(false);
        }

        return () => { vigente = false; };
    }, [paciente]);

    async function ejecutar(e, accion) {
        e.preventDefault();
        if (ocupado || cargando) return;

        setOcupado(true);
        setError("");
        setMensaje("");

        try {
            await accion();
            aplicar(await api.seguimiento(paciente));
            setMensaje("Registro guardado correctamente.");
        } catch (err) {
            setError(err.response?.data?.mensaje || "Error al guardar.");
        } finally {
            setOcupado(false);
        }
    }

    const fichaId = datos.fichas[0]?.id;

    return (
        <section>
            <h2>Seguimiento nutricional</h2>

            {error && <p role="alert">{error}</p>}
            {mensaje && <p role="status">{mensaje}</p>}

            {profesional && (
                <label>
                    Seleccionar paciente
                    <select value={paciente} disabled={ocupado}
                        onChange={e => setPaciente(e.target.value)}>
                        <option value="">Seleccionar</option>
                        {lista.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.nombre}
                            </option>
                        ))}
                    </select>
                </label>
            )}

            {profesional && !lista.length &&
                <p>Necesitas una cita confirmada o completada con el paciente.</p>}

            {cargando && <p>Cargando información clínica...</p>}

            {paciente && !cargando && profesional && (
                <>
                    <form onSubmit={e => ejecutar(e,
                        () => api.guardarFicha(paciente, ficha))}>
                        <h3>Ficha clínica</h3>
                        <Campos datos={ficha} cambiar={setFicha} />
                        <Boton tipo="submit" disabled={ocupado}>
                            Guardar ficha
                        </Boton>
                    </form>

                    {fichaId && (
                        <>
                            <form onSubmit={e => ejecutar(e, async () => {
                                await api.registrarMedicion(fichaId, medicion);
                                setMedicion(medicionInicial);
                            })}>
                                <h3>Registrar medición</h3>
                                <Campos datos={medicion}
                                    cambiar={setMedicion} numericos />
                                <Boton tipo="submit" disabled={ocupado}>
                                    Guardar medición
                                </Boton>
                            </form>

                            <form onSubmit={e => ejecutar(e, async () => {
                                await api.registrarPlan(fichaId, plan);
                                setPlan(planInicial);
                            })}>
                                <h3>Nuevo plan alimentario</h3>
                                <Campos datos={plan} cambiar={setPlan} />
                                <Boton tipo="submit" disabled={ocupado}>
                                    Guardar plan
                                </Boton>
                            </form>
                        </>
                    )}
                </>
            )}

            {!profesional && datos.fichas.map(f => (
                <article className="catalogo-card" key={f.id}>
                    <h3>Ficha clínica</h3>
                    <p>Profesional: {f.nutricionista_nombre}</p>
                    <p>Objetivo: {f.objetivo}</p>
                    <p>Diagnóstico: {f.diagnostico}</p>
                    <p>Observaciones: {f.observaciones}</p>
                </article>
            ))}

            {paciente && !cargando && (
                <>
                    <h3>Historial de mediciones</h3>

                    {!datos.mediciones.length &&
                        <p>No hay mediciones registradas.</p>}

                    {datos.fichas.map(f => (
                        <GraficoPeso key={f.id}
                            mediciones={datos.mediciones.filter(
                                m => m.ficha_id === f.id
                            )} />
                    ))}

                    <div className="catalogo-grid">
                        {datos.mediciones.map(m => (
                            <article className="catalogo-card" key={m.id}>
                                <p>{new Date(m.fecha).toLocaleDateString("es-CL")}</p>
                                <p>Peso: {m.peso} kg</p>
                                <p>Altura: {m.altura} cm</p>
                                <p>Cintura: {m.cintura} cm</p>
                                <p>IMC: {m.imc}</p>
                            </article>
                        ))}
                    </div>

                    <h3>Planes alimentarios</h3>

                    {!datos.planes.length && <p>No hay planes asignados.</p>}

                    {datos.planes.map(p => (
                        <article className="catalogo-card" key={p.id}>
                            <h3>{p.titulo}</h3>
                            <p>Desayuno: {p.desayuno}</p>
                            <p>Almuerzo: {p.almuerzo}</p>
                            <p>Once: {p.once}</p>
                            <p>Cena: {p.cena}</p>
                            <p>Recomendaciones: {p.recomendaciones}</p>
                            <p>Hasta: {String(p.fecha_termino).slice(0,10)}</p>
                        </article>
                    ))}
                </>
            )}
        </section>
    );
}

export default ModuloClinico;
