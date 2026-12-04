import {useAuth} from "../../context/AuthContext.jsx";
import { useEffect, useState } from "react";
import api from "../../services/api.js";
import Boton from "../atoms/Boton.jsx";

function EditarPerfil() {
    const {actualizarUsuario}=useAuth();
    const [datos, setDatos] = useState(null);
    const [mensaje, setMensaje] = useState("");
    const [ocupado, setOcupado] = useState(false);

    useEffect(() => {
        api.get("/perfil")
            .then(r => setDatos(r.data))
            .catch(() => setMensaje("Error al cargar perfil."));
    }, []);

    async function guardar(e) {
        e.preventDefault();
        setOcupado(true);

        try {
            const { data } = await api.put("/perfil", datos);
            setDatos(data);
            actualizarUsuario(data);
            setMensaje("Perfil actualizado.");
        } catch (err) {
            setMensaje(err.response?.data?.mensaje || "Error al actualizar.");
        } finally {
            setOcupado(false);
        }
    }

    return (
        <section>
            <h2>Mi perfil</h2>
            <p role="status">{mensaje}</p>

            {!datos ? (
                <p>{mensaje ? "Perfil no disponible" : "Cargando perfil..."}</p>
            ) : (
                <form onSubmit={guardar}>
                    {["nombre", "correo", "telefono"].map(campo => (
                        <label key={campo}>
                            {campo}
                            <input
                                type={campo === "correo" ? "email" :
                                    campo === "telefono" ? "tel" : "text"}
                                required={campo !== "telefono"}
                                value={datos[campo] || ""}
                                onChange={e => setDatos(d => ({
                                    ...d, [campo]: e.target.value
                                }))}
                            />
                        </label>
                    ))}
                    <Boton tipo="submit" disabled={ocupado}>
                        Guardar perfil
                    </Boton>
                </form>
            )}
        </section>
    );
}

export default EditarPerfil;
