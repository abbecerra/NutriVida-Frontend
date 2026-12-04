import FormAgenda from "../components/organisms/FormAgenda.jsx";

function Agenda() {
    return (
        <>
            <section>
                <h1>Agenda tu hora</h1>
                <p>
                    Selecciona un profesional, servicio y horario disponible.
                </p>
            </section>

            <section>
                <FormAgenda />
            </section>
        </>
    );
}

export default Agenda;