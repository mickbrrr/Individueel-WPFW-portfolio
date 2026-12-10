import profilePhoto from "../assets/profile.jpg";
import ContactForm from "../components/ContactForm.jsx";

export default function HomePage() {
    return (
        <>
            <div className="profile-container">

                <img
                    className="profile-photo"
                    src={profilePhoto}
                    alt="Foto van Mick Rihen Brutus"
                />

                <div className="profile-info">
                    <p>
                        Motivated and hardworking student with a strong sense
                        of responsibility and a willingness to learn.
                        I work well both independently and as part of a team
                        and enjoy developing new skills.
                        I am organized, reliable, and have good teamwork
                        and problem-solving skills.
                        I am always willing to take on new challenges.
                        Outside of school, I enjoy going to the gym
                        and playing and watching football.
                    </p>
                </div>

            </div>

            <section className="info-container">

                <div className="Vaardigheden-info info-box">
                    <h3>Vaardigheden</h3>
                    <p>
                        Ik heb ervaring met programmeertalen zoals
                        Python, Java en JavaScript. Daarnaast ben ik
                        bekend met webdevelopment-frameworks en databases.
                    </p>
                </div>

                <div className="Educaties-info info-box">
                    <h3>Educaties</h3>
                    <p>
                        Ik studeer momenteel Software Engineering
                        in Den Haag en richt mij op het verder
                        ontwikkelen van mijn programmeervaardigheden.
                    </p>
                </div>

                <div className="interesses-info info-box">
                    <h3>Hobby's en interesses</h3>
                    <p>
                        In mijn vrije tijd speel ik graag schaak
                        en andere videogames. Daarnaast kijk ik graag
                        films en doe ik leuke activiteiten met mijn vrienden.
                    </p>
                </div>

                <div className="Doelen-info info-box">
                    <h3>Doelen</h3>
                    <p>
                        Mijn doel is om een goede software engineer
                        te worden en bij te dragen aan innovatieve projecten.
                    </p>
                </div>

                </section>

            <ContactForm />

        </>
    );
}