import { useState } from "react";

export default function ContactForm() {
    const [fouten, setFouten] = useState({});
    const [status, setStatus] = useState("");

    const velden = [
        {
            id: "naam",
            boodschap: "Vul minimaal 2 tekens in!"
        },
        {
            id: "email",
            boodschap: "Vul een geldig e-mailadres in!"
        },
        {
            id: "bericht",
            boodschap: "Schrijf minimaal 10 tekens!"
        }
    ];


    function verwerkFormulier(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const nieuweFouten = {};

    velden.forEach((veld) => {
        const input = form.elements[veld.id];

        if (!input.checkValidity()) {
            nieuweFouten[veld.id] = veld.boodschap;
        }
    });

    setFouten(nieuweFouten);

    if (Object.keys(nieuweFouten).length > 0) {
        setStatus("error");
        return;
    }

    setStatus("success");
    form.reset();
}


    return (
    <section>
        <div className="contact-container">
            <h2>Contact</h2>

            <form id="contact-form"
                  noValidate
                  onSubmit={verwerkFormulier}>

                <label htmlFor="naam">Naam</label>
                <input
                    id="naam"
                    name="naam"
                    type="text"
                    required
                    minLength={2}
                    aria-describedby="naam-error"
                    aria-invalid={!!fouten.naam}
                />
                <span id="naam-error" role="alert">
                    {fouten.naam}
                </span>

                <br /><br />

                <label htmlFor="email">E-mail</label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    aria-describedby="email-error"
                    aria-invalid={!!fouten.email}
                />
                <span id="email-error" role="alert">
                    {fouten.email}
                </span>

                <br /><br />

                <label htmlFor="bericht">Bericht</label>
                <textarea
                    id="bericht"
                    name="bericht"
                    required
                    minLength={10}
                    aria-describedby="bericht-error"
                    aria-invalid={!!fouten.bericht}
                />
                <span id="bericht-error" role="alert">
                    {fouten.bericht}
                </span>

                <br /><br />

                <button type="submit">Versturen</button>

                <div id="form-status"
                     className={status}
                     aria-live="polite">

                    {status === "error" &&
                        "Er zijn nog fouten in het formulier."}

                    {status === "success" &&
                        "Formulier succesvol ingevuld!"}
                </div>

            </form>
        </div>
    </section>
);
}