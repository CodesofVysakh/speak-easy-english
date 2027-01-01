import { SiteHeader, SiteFooter } from "../SiteChrome";

const CONTACT = "your-email@example.com"; // change this before publishing

export const metadata = { title: "Privacy policy: Speak Easy" };

export default function Privacy() {
    return (
        <>
            <SiteHeader />
            <main>
                <h1>Privacy policy</h1>
                <p>Speak Easy is an AI English tutor.</p>
                <h2>What we process</h2>
                <p>
                    Voice recordings, typed and spoken messages, your name,
                    level, language, lesson topic and short notes about
                    mistakes. Our server also sees your IP address, to limit
                    misuse.
                </p>
                <h2>Who receives it</h2>
                <p>
                    Our server is hosted by Vercel. Recordings and lesson text
                    are sent to Groq to turn speech into text and to write the
                    tutor&apos;s answers. Their own terms and privacy policies
                    apply.
                </p>
                <h2>What is kept</h2>
                <p>
                    Your settings and notes are stored on your device. Our app
                    does not save recordings or lessons in a database. If you
                    report an answer, that answer is written to our server logs
                    for review.
                </p>
                <h2>Your choices</h2>
                <p>
                    You can stop sharing data with AI from the start screen.
                    Uninstalling the app removes what is stored on your device.
                </p>
                <h2>Contact</h2>
                <p>{CONTACT}</p>
            </main>
            <SiteFooter />
        </>
    );
}
