import api from "../../services/api.js";
import { useEffect, useState } from "react";
import { useServicios } from "../../context/ServiciosContext.jsx";
import Boton from "../atoms/Boton.jsx";

const inicial = {
    nombre: "",
    descripcion: "",
    precio: "",
    duracion: "", categoria_id: ""
};

function GestionCatalogo() {
    const { servicios, crear, actualizar, eliminar, cargando, error: errorCarga } = useServicios();

    const [categorias,setCategorias]=useState([]);
    useEffect(()=>{api.get("/categorias").then(r=>setCategorias(r.data)).catch(()=>setMensaje("Error al cargar categorías"))},[]);
    const [tipo, setTipo] = useState("servicios");
    const [form, setForm] = useState(inicial);
    const [editando, setEditando] = useState(null);
    const [mensaje, setMensaje] = useState("");
    const [ocupado, setOcupado] = useState(false);

    function limpiar() {
        setForm(inicial);
        setEditando(null);
    }

    function editar(s) {
        setEditando(s.id);
        setTipo(s.id.split("-")[0]);
        setForm({
            nombre: s.titulo,
            descripcion: s.descripcion,
            precio: s.precio,
            duracion: s.duracion_minutos || s.duracion_dias, categoria_id: s.categoria_id || ""
        });
        setMensaje("");
    }

    async function guardar(e) {
        e.preventDefault();
        if (ocupado) return;

        if (!form.nombre.trim() || !form.descripcion.trim() ||
            form.precio === "" || Number(form.precio) < 0 ||
            !Number.isInteger(Number(form.precio)) ||
            !Number.isInteger(Number(form.duracion)) ||
            Number(form.duracion) <= 0) {
            setMensaje("Revisa los datos ingresados.");
            return;
        }

        const datos = {
            nombre: form.nombre.trim(),
            descripcion: form.descripcion.trim(),
            precio: Number(form.precio),
            categoria_id: form.categoria_id ? Number(form.categoria_id) : null,
            [tipo === "planes" ? "duracion_dias" : "duracion_minutos"]:
                Number(form.duracion)
        };

        setOcupado(true);

        try {
            if (editando) {
                await actualizar(editando, datos);
            } else {
                await crear(datos, tipo);
            }

            limpiar();
            setMensaje("Registro guardado correctamente.");
        } catch (err) {
            setMensaje(err.response?.data?.mensaje || "Error al guardar.");
        } finally {
            setOcupado(false);
        }
    }

    async function borrar(id) {
        if (!window.confirm("¿Desactivar este registro?")) return;

        setOcupado(true);

        try {
            await eliminar(id);
            if (editando === id) limpiar();
            setMensaje("Registro desactivado.");
        } catch (err) {
            setMensaje(err.response?.data?.mensaje || "Error al desactivar.");
        } finally {
            setOcupado(false);
        }
    }

    return (
        <section>
            <h2>Administración del catálogo</h2>
            <p role="status">{mensaje}</p>
            {errorCarga && <p role="alert">{errorCarga}</p>}

            <form onSubmit={guardar}>
                <label htmlFor="catalogo-tipo">Tipo</label>
                <select id="catalogo-tipo" value={tipo} disabled={!!editando || ocupado}
                    onChange={e => setTipo(e.target.value)}>
                    <option value="servicios">Servicio</option>
                    <option value="planes">Plan nutricional</option>
                </select>

                <label>Categoría<select value={form.categoria_id} onChange={e=>setForm(f=>({...f,categoria_id:e.target.value}))}><option value="">Sin categoría</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
                {Object.entries(form).filter(([c])=>c!=="categoria_id").map(([campo, valor]) => (
                    <label key={campo}>
                        {campo === "duracion"
                            ? `Duración (${tipo === "planes" ? "días" : "minutos"})`
                            : campo}
                        <input required value={valor}
                            type={["precio", "duracion"].includes(campo) ? "number" : "text"}
                            min={campo === "duracion" ? 1 : 0}
                            onChange={e => setForm(f => ({ ...f, [campo]: e.target.value }))} />
                    </label>
                ))}

                <Boton tipo="submit" disabled={ocupado}>
                    {editando ? "Actualizar" : "Crear"}
                </Boton>
                <Boton onClick={limpiar} disabled={ocupado}>Limpiar</Boton>
            </form>

            {cargando && <p>Cargando catálogo...</p>}

            <div className="catalogo-grid">
                {servicios.map(s => (
                    <article className="catalogo-card" key={s.id}>
                        <h3>{s.titulo}</h3>
                        <p>{s.tipo}</p>
                        <p>${s.precio.toLocaleString("es-CL")}</p>
                        <Boton disabled={ocupado} onClick={() => editar(s)}>Editar</Boton>
                        <Boton disabled={ocupado} onClick={() => borrar(s.id)}>Desactivar</Boton>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default GestionCatalogo;
