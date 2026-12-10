import { Link } from "react-router";
import video from "../assets/video2.mp4";

export default function BlogPostCard({ blogpost }) {
    return (
        <article className="blog-article">

            <h2>
                <Link to={`/blogposts/${blogpost.id}`}>
                    {blogpost.titel}
                </Link>
            </h2>

            {blogpost.titel === "Fireship-video" && (
                <video controls>
                    <source src={video} type="video/mp4" />
                    Je browser ondersteunt het video-element niet.
                </video>
            )}

            <p>{blogpost.inhoud}</p>

            {blogpost.titel === "Fireship-video" && (
                <p>
                    <a href="https://youtu.be/UuqSy1jPSUw?si=Bi2pwJlYKBpnXhsl">
                        Bekijk fireship-video
                    </a>
                </p>
            )}

        </article>
    );
}