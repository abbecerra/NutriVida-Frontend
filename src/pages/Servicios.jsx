import api from "../services/api.js";
import { useEffect, useState } from "react";
import Boton from "../components/atoms/Boton.jsx";
import { useServicios } from "../context/ServiciosContext.jsx";

function Servicios() {
    const { servicios, cargando, error, recargar } = useServicios();
    const [busqueda, setBusqueda] = useState("");
    const [categorias,setCategorias]=useState([]);
    const [categoria,setCategoria]=useState("");
    useEffect(()=>{api.get("/categorias").then(r=>setCategorias(r.data)).catch(()=>{})},[]);
    const [tipo, setTipo] = useState("");

    const filtrados = servicios.filter(s =>
        (!tipo || s.tipo === tipo) && (!categoria || String(s.categoria_id)===categoria) &&
        `${s.titulo} ${s.descripcion}`
            .toLowerCase()
            .includes(busqueda.toLowerCase())
    );

    return (
        <section>
            <h1>Nuestros servicios</h1>
            <p>Conoce nuestras consultas y planes nutricionales.</p>

            <label htmlFor="buscar">Buscar servicio</label>
            <input id="buscar" value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre..." />

            <label htmlFor="tipo">Tipo de servicio</label>
            <select id="tipo" value={tipo}
                onChange={e => setTipo(e.target.value)}>
                <option value="">Todos</option>
                <option value="Consulta">Consultas</option>
                <option value="Plan nutricional">Planes</option>
            </select>

            <label>Categoría<select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
            {cargando && <p role="status">Cargando catálogo...</p>}
            {error && (
                <>
                    <p role="alert">{error}</p>
                    <Boton onClick={recargar}>Reintentar</Boton>
                </>
            )}

            {!cargando && !error && filtrados.length === 0 &&
                <p>No se encontraron servicios.</p>}

            <div className="catalogo-grid">
                {filtrados.map(s => (
                    <article className="catalogo-card" key={s.id}>
                        <h2>{s.titulo}</h2>
                        <p>{s.tipo}</p>
                        <p>{s.descripcion}</p>
                        <p>{s.duracion}</p>
                        <strong>
                            ${s.precio.toLocaleString("es-CL")}
                        </strong>
                        <Boton to={`/servicios/${s.id}`}>
                            Ver detalles
                        </Boton>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default Servicios;
