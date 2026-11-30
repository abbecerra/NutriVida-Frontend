import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import CampoFormulario from "../molecules/CampoFormulario.jsx";
import Boton from "../atoms/Boton.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import {
    validarCorreo,
    validarRequerido,
    sinErrores
} from "../../utils/validaciones.js";

const formularioVacio = { correo: "", clave: "" };

function FormLogin() {
    const [formulario, setFormulario] = useState(formularioVacio);
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState("");
    const [enviando, setEnviando] = useState(false);

    const { iniciarSesion, error } = useAuth();
    const navegar = useNavigate();
    const ubicacion = useLocation();

    const destino = ubicacion.state?.desde || "/panel";

    function manejarCambio(evento) {
        const { name, value } = evento.target;
        setFormulario(anterior => ({
            ...anterior,
            [name]: value
        }));
    }

    async function manejarEnvio(evento) {
        evento.preventDefault();

        if (enviando) return;

        setMensaje("");

        const nuevosErrores = {
            correo: validarCorreo(formulario.correo),
            clave: validarRequerido(
                formulario.clave,
                "Ingresa tu contraseña."
            ),
        };

        setErrores(nuevosErrores);

        if (!sinErrores(nuevosErrores)) {
            setMensaje("Revisa los campos marcados en rojo.");
            return;
        }

        setEnviando(true);

        try {
            const correcto = await iniciarSesion(
                formulario.correo,
                formulario.clave
            );

            if (correcto) {
                navegar(destino, { replace: true });
            } else {
                setMensaje("No se pudo iniciar sesión.");
                setFormulario(anterior => ({
                    ...anterior,
                    clave: ""
                }));
            }
        } catch {
            setMensaje("Error de conexión con el servidor.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form id="form-login" onSubmit={manejarEnvio} noValidate>
            <p id="mensaje-login" role="alert">
                {mensaje && (error || mensaje)}
            </p>

            <CampoFormulario
                id="correo"
                etiqueta="Correo electrónico"
                tipo="email"
                autoComplete="username"
                valor={formulario.correo}
                error={errores.correo}
                onChange={manejarCambio}
            />

            <CampoFormulario
                id="clave"
                etiqueta="Contraseña"
                tipo="password"
                autoComplete="current-password"
                valor={formulario.clave}
                error={errores.clave}
                onChange={manejarCambio}
            />

            <Boton tipo="submit" disabled={enviando}>
                {enviando ? "Iniciando sesión..." : "Iniciar sesión"}
            </Boton>
        </form>
    );
}

export default FormLogin;
