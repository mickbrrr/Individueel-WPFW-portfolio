import { useState, useEffect } from "react";

export default function Weather() {
    const [weerData, setWeerData] = useState(null);
    const [error, setError] = useState(null);

    const url =
        "https://api.open-meteo.com/v1/forecast?latitude=52.07&longitude=4.3&hourly=temperature_2m&current=temperature_2m,wind_speed_10m&timezone=auto";

    useEffect(() => {
        async function haalWeerOp() {
            try {
                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(
                        "Weergegevens konden niet worden geladen."
                    );
                }

                const data = await response.json();
                setWeerData(data);

            } catch (error) {
                setError(
                    "Weergegevens konden niet worden geladen."
                );
            }
        }

        haalWeerOp();
    }, []);

    return (
        <section className="weather-section">
            <h3>Actueel weer in Den Haag</h3>

            <div id="weer-data">
                {error && <p>{error}</p>}

                {!weerData && !error && (
                    <p>Weergegevens laden...</p>
                )}

                {weerData && (
                    <>
                        <p>
                            Temperatuur: {weerData.current.temperature_2m}{" "}
                            {weerData.current_units.temperature_2m}
                        </p>

                        <p>
                            Windsnelheid: {weerData.current.wind_speed_10m}{" "}
                            {weerData.current_units.wind_speed_10m}
                        </p>
                    </>
                )}
            </div>
        </section>
    );
}