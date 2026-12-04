import { useEffect, useState } from "react";
import api from "../../services/api.js";
import Boton from "../atoms/Boton.jsx";

function Reportes() {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(true);

    async function cargar() {
        setCargando(true);
        setError("");

        try {
            setDatos((await api.get("/reportes")).data);
        } catch {
            setError("No se pudieron cargar los reportes.");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => { cargar(); }, []);

    const total = datos?.estados.reduce(
        (suma, e) => suma + e.cantidad, 0
    ) || 0;

    return (
        <section>
            <h2>Reportes y estadísticas</h2>
            <Boton onClick={cargar} disabled={cargando}>
                Actualizar estadísticas
            </Boton>

            {cargando && <p>Cargando reportes...</p>}
            {error && <p role="alert">{error}</p>}

            {datos && (
                <>
                    <div className="catalogo-grid">
                        <article className="catalogo-card">
                            <h3>Total de citas</h3>
                            <strong>{total}</strong>
                        </article>

                        {["Pendiente","Confirmada","Completada","Cancelada","Inasistencia"]
                            .map(estado => (
                                <article className="catalogo-card" key={estado}>
                                    <h3>{estado}</h3>
                                    <strong>
                                        {datos.estados.find(
                                            e => e.estado === estado
                                        )?.cantidad || 0}
                                    </strong>
                                </article>
                            ))}
                    </div>

                    <h3>Servicios más solicitados</h3>

                    {!datos.servicios.length && <p>Sin registros.</p>}

                    {datos.servicios.map(s => (
                        <div key={s.nombre} style={{marginBottom: 12}}>
                            <p>{s.nombre}: {s.cantidad}</p>
                            <progress value={s.cantidad}
                                max={Math.max(total, 1)}
                                style={{width: "100%"}} />
                        </div>
                    ))}

                    <h3>Actividad de nutricionistas</h3>

                    <div className="catalogo-grid">
                        {datos.nutricionistas.map(n => (
                            <article className="catalogo-card" key={n.nombre}>
                                <h3>{n.nombre}</h3>
                                <p>Total: {n.total}</p>
                                <p>Completadas: {n.completadas}</p>
                                <p>Canceladas: {n.canceladas}</p>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}

export default Reportes;
