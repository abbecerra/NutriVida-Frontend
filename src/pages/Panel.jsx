import Extras from "../components/organisms/Extras.jsx";
import Reportes from "../components/organisms/Reportes.jsx";
import ModuloClinico from "../components/organisms/ModuloClinico.jsx";
import EditarPerfil from "../components/organisms/EditarPerfil.jsx";
import GestionCatalogo from "../components/organisms/GestionCatalogo.jsx";
import GestionCitas from "../components/organisms/GestionCitas.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import GestionUsuarios from "../components/organisms/GestionUsuarios.jsx";

function Panel() {
    const { usuario } = useAuth();

    return (
        <>
            <section>
                <h1>Hola, {usuario.nombre}</h1>
                <p>
                    Iniciaste sesión como
                    {" "}<strong>{usuario.rol}</strong>.
                </p>
                <p>{usuario.correo}</p>
            </section>

            
            <EditarPerfil />
            <GestionCitas />
            <Extras />
            {["Administrador", "Nutricionista"].includes(usuario.rol) &&
                <Reportes />}
            {["Paciente", "Nutricionista"].includes(usuario.rol) &&
                <ModuloClinico />}

            {usuario.rol === "Administrador" && (
                <section>
                    <h2>Panel de administración</h2>
                    <GestionUsuarios />
                    <GestionCatalogo />
                </section>
            )}

            {usuario.rol === "Nutricionista" && (
                <section>
                    <h2>Panel del nutricionista</h2>
                    <p>Consulta y administra tu agenda profesional.</p>
                </section>
            )}

            {usuario.rol === "Paciente" && (
                <section>
                    <h2>Panel del paciente</h2>
                    <p>Consulta tus citas y seguimiento nutricional.</p>
                </section>
            )}
        </>
    );
}

export default Panel;
