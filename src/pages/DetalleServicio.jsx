import { useParams } from "react-router-dom";
import Boton from "../components/atoms/Boton.jsx";
import { useServicios } from "../context/ServiciosContext.jsx";

function DetalleServicio() {
    const { id } = useParams();
    const { obtener, cargando, error } = useServicios();

    if (cargando) return <p>Cargando servicio...</p>;
    if (error) return <p role="alert">{error}</p>;

    const servicio = obtener(id);

    if (!servicio) {
        return (
            <section>
                <h1>Servicio no encontrado</h1>
                <Boton to="/servicios">Volver al catálogo</Boton>
            </section>
        );
    }

    return (
        <section>
            <h1>{servicio.titulo}</h1>
            <p>{servicio.descripcion}</p>
            <p>Tipo: {servicio.tipo}</p>
            <p>Duración: {servicio.duracion}</p>
            <p>Precio: ${servicio.precio.toLocaleString("es-CL")}</p>
            <Boton to={servicio.tipo === "Consulta"
                ? `/agenda?servicio=${servicio.idBD}`
                : "/contacto"}>
                {servicio.tipo === "Consulta"
                    ? "Agendar consulta"
                    : "Consultar por este plan"}
            </Boton>
            <Boton to="/servicios">Volver</Boton>
        </section>
    );
}

export default DetalleServicio;
