import { useAuth } from "../context/AuthContext.jsx";
import GestionUsuarios from "../components/organisms/GestionUsuarios.jsx";

function Panel() {
    const { usuario } = useAuth();

    return (
        <>
            <section>
                <h1>Hola, {usuario.nombre}</h1>
                <p>
                    Iniciaste sesión como <strong>{usuario.rol}</strong> ({usuario.correo}).
                </p>
            </section>

            <section>
                <h2>Horas agendadas</h2>
                <p>Todavía no hay horas registradas en el sistema.</p>
            </section>

            <GestionUsuarios />
        </>
    );
}

export default Panel; 