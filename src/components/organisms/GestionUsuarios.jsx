import { useEffect, useState } from "react";
import {
    listarUsuarios,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario,
} from "../../services/usuarioService.js";
import Boton from "../atoms/Boton.jsx";

const estadoInicial = {
    nombre: "",
    correo: "",
    password: "",
    rol: "Paciente",
    activo: true,
};

function GestionUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [formulario, setFormulario] = useState(estadoInicial);
    const [editandoId, setEditandoId] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    async function cargarUsuarios() {
        setCargando(true);
        setError("");
        try {
            const lista = await listarUsuarios();
            setUsuarios(lista);
        } catch (err) {
            setError(
                err?.response?.data?.mensaje ||
                    err?.response?.data?.error ||
                    "No se pudo cargar la lista de usuarios desde la API."
            );
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarUsuarios();
    }, []);

    function manejarCambio(e) {
        const { name, value, type, checked } = e.target;
        setFormulario((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    function iniciarEdicion(usuario) {
        setEditandoId(usuario.id);
        setFormulario({
            nombre: usuario.nombre || "",
            correo: usuario.correo || "",
            password: "",
            rol: usuario.rol || usuario.rol_nombre || "Paciente",
            activo: usuario.activo !== false,
        });
        setMensaje("");
        setError("");
    }

    function cancelarEdicion() {
        setEditandoId(null);
        setFormulario(estadoInicial);
        setError("");
    }

    async function manejarSubmit(e) {
        e.preventDefault();
        setMensaje("");
        setError("");

        if (!formulario.nombre.trim() || !formulario.correo.trim()) {
            setError("Nombre y correo son obligatorios.");
            return;
        }

        if (!editandoId && !formulario.password.trim()) {
            setError("La contraseña es obligatoria al crear un usuario.");
            return;
        }

        try {
            if (editandoId) {
                await actualizarUsuario(editandoId, formulario);
                setMensaje("Usuario actualizado correctamente.");
            } else {
                await crearUsuario(formulario);
                setMensaje("Usuario creado correctamente.");
            }
            cancelarEdicion();
            await cargarUsuarios();
        } catch (err) {
            setError(
                err?.response?.data?.mensaje ||
                    err?.response?.data?.error ||
                    "Error al guardar el usuario."
            );
        }
    }

    async function manejarEliminar(id) {
        setMensaje("");
        setError("");
        try {
            await eliminarUsuario(id);
            setMensaje("Usuario eliminado o desactivado correctamente.");
            if (editandoId === id) {
                cancelarEdicion();
            }
            await cargarUsuarios();
        } catch (err) {
            setError(
                err?.response?.data?.mensaje ||
                    err?.response?.data?.error ||
                    "No se pudo eliminar el usuario."
            );
        }
    }

    return (
        <section id="crud-usuarios" className="mt-4">
            <h2>Gestión de Usuarios (CRUD)</h2>

            {mensaje && (
                <div className="alert alert-success" role="status">
                    {mensaje}
                </div>
            )}
            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            <form onSubmit={manejarSubmit} className="mb-4 p-3 border rounded">
                <h3>{editandoId ? `Editar usuario #${editandoId}` : "Nuevo usuario"}</h3>

                <div className="row g-3">
                    <div className="col-md-4">
                        <label htmlFor="usuario-nombre" className="form-label">
                            Nombre
                        </label>
                        <input
                            id="usuario-nombre"
                            name="nombre"
                            type="text"
                            className="form-control"
                            value={formulario.nombre}
                            onChange={manejarCambio}
                            required
                        />
                    </div>

                    <div className="col-md-4">
                        <label htmlFor="usuario-correo" className="form-label">
                            Correo electrónico
                        </label>
                        <input
                            id="usuario-correo"
                            name="correo"
                            type="email"
                            className="form-control"
                            value={formulario.correo}
                            onChange={manejarCambio}
                            required
                        />
                    </div>

                    <div className="col-md-4">
                        <label htmlFor="usuario-password" className="form-label">
                            Contraseña {editandoId ? "(opcional al editar)" : ""}
                        </label>
                        <input
                            id="usuario-password"
                            name="password"
                            type="password"
                            className="form-control"
                            value={formulario.password}
                            onChange={manejarCambio}
                        />
                    </div>

                    <div className="col-md-4">
                        <label htmlFor="usuario-rol" className="form-label">
                            Rol
                        </label>
                        <select
                            id="usuario-rol"
                            name="rol"
                            className="form-select"
                            value={formulario.rol}
                            onChange={manejarCambio}
                        >
                            <option value="Administrador">Administrador</option>
                            <option value="Nutricionista">Nutricionista</option>
                            <option value="Paciente">Paciente</option>
                        </select>
                    </div>

                    <div className="col-md-4 d-flex align-items-end">
                        <div className="form-check">
                            <input
                                id="usuario-activo"
                                name="activo"
                                type="checkbox"
                                className="form-check-input"
                                checked={formulario.activo}
                                onChange={manejarCambio}
                            />
                            <label htmlFor="usuario-activo" className="form-check-label">
                                Usuario activo
                            </label>
                        </div>
                    </div>
                </div>

                <div className="mt-3 d-flex gap-2">
                    <Boton tipo="submit">
                        {editandoId ? "Guardar cambios" : "Crear usuario"}
                    </Boton>
                    {editandoId && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={cancelarEdicion}
                        >
                            Cancelar
                        </button>
                    )}
                </div>
            </form>

            {cargando ? (
                <p>Cargando usuarios...</p>
            ) : (
                <div className="table-responsive">
                    <table className="table table-striped align-middle">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.length === 0 ? (
                                <tr>
                                    <td colSpan="6">No hay usuarios para mostrar.</td>
                                </tr>
                            ) : (
                                usuarios.map((u) => (
                                    <tr key={u.id}>
                                        <td>{u.id}</td>
                                        <td>{u.nombre}</td>
                                        <td>{u.correo}</td>
                                        <td>{u.rol || u.rol_nombre || "-"}</td>
                                        <td>{u.activo === false ? "Inactivo" : "Activo"}</td>
                                        <td className="d-flex gap-2">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() => iniciarEdicion(u)}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => manejarEliminar(u.id)}
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

export default GestionUsuarios; 