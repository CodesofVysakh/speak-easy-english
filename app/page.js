import Tutor from './Tutor';
import { SiteHeader, SiteFooter } from './SiteChrome';
import { SITE_URL, DESCRIPTION } from '../lib/site';
import { Analytics } from "@vercel/analytics/next"

export const metadata = { alternates: { canonical: '/' } };

const FAQ = [
  ['Is Speak Easy free?', 'Yes. You can practise for free without creating an account.'],
  ['Who is this English tutor for?', 'Beginners who want to learn by speaking: students, job seekers, homemakers and anyone who feels shy about talking in English.'],
  ['Do I need to speak well already?', 'No. Choose "complete beginner". The tutor uses short, simple sentences and suggests answers when you are stuck.'],
  ['Can I get help in my own language?', 'Yes. Enter your language, such as Tamil, Hindi, Telugu, Kannada or Malayalam, to see hints in it. AI translations can have mistakes.'],
  ['Can I type instead of speaking?', 'Yes. You can write your answer at any time.'],
  ['Do I need to create an account?', 'No. You can start a lesson straight away.'],
];

const schema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Speak Easy',
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Web',
  inLanguage: 'en',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
};

export default function Page() {
  return (
    <>
      <Analytics />
      <SiteHeader />
      <Tutor />
      <article className="about">
        <h2>Speak English with confidence, one conversation at a time</h2>
        <p>Speak Easy is an AI English tutor for beginners. You talk, the tutor listens and answers, and every lesson is a new everyday situation such as shopping, meeting a neighbour or a job interview.</p>
        <h2 id="how">How a lesson works</h2>
        <ol>
          <li>Choose your level and a topic, or let the tutor surprise you.</li>
          <li>Tap to speak, or type your answer.</li>
          <li>Get one simple correction at a time and hear the better sentence.</li>
          <li>Finish the lesson to see your mistakes, new words and what to practise next.</li>
        </ol>
        <h2 id="faq">Common questions</h2>
        {FAQ.map(([q, a]) => (
          <section key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </section>
        ))}
      </article>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    </>
  );
}