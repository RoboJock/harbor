import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
};

const questions = [
  {
    q: "What is an API?",
    a: "An API is a way for one program to ask another program for something. You send a request, and it sends data back. A weather app can ask a weather API for today’s forecast instead of measuring the sky itself.",
  },
  {
    q: "What are APIs used for?",
    a: "Apps use them to fetch data or do a job: look up a place, send an email, check a price, sign someone in, or pull a news story. Harbor lists free public ones you can try.",
  },
  {
    q: "What is a public API?",
    a: "A public API is one the maker lets other people use. Many on this list are free to try. Some still ask you to sign up before they answer.",
  },
  {
    q: "What does “No key” mean?",
    a: "You can call it without a secret code. The address is enough. The owner may still limit how often you can ask.",
  },
  {
    q: "What does “API key” mean?",
    a: "An API key is a private code the owner gives you, usually after you sign up. You send it with each request so they know who is asking. Keep it out of public pages.",
  },
  {
    q: "What is OAuth?",
    a: "OAuth lets an app act for a person without taking their password. You sign in at the service, and it hands the app a limited pass. “Sign in with Google” works this way.",
  },
  {
    q: "What does HTTPS mean?",
    a: "HTTPS means the request travels over an encrypted connection, so other people on the network can’t easily read it. The HTTPS filter keeps only APIs that support that.",
  },
  {
    q: "What does “CORS open” mean?",
    a: "CORS is a browser rule about which websites may call an API directly. Open means a page in the browser can call it. If it isn’t open, a server you control can still call it. The browser is the part that gets blocked.",
  },
  {
    q: "How do categories work?",
    a: "Categories group APIs by topic, such as weather or books. The number under a name is how many APIs are in that group. Open one to see them and a short note on what they cover.",
  },
  {
    q: "How do I use an API I find here?",
    a: "Open its docs from the result. The docs show the address to call and what comes back. If it needs a key or OAuth, sign up with that provider first.",
  },
  {
    q: "What happens when I save an API?",
    a: "Saving keeps it on your account so you can come back. Harbor does not call the API for you. You still follow that provider’s docs and terms.",
  },
  {
    q: "Where does the list come from?",
    a: "Listings come from the public APIs directory. Harbor keeps a copy so search stays fast. A provider can change limits, price, or shut down, so check their site before you rely on one.",
    source: true,
  },
];

export default function FaqPage() {
  return (
    <section className="faq">
      <h1 className="page-title">FAQ</h1>
      <p className="status">Short answers about APIs and the filters on Harbor.</p>
      <div className="faq-list">
        {questions.map((item) => (
          <article key={item.q}>
            <h2>{item.q}</h2>
            <p>
              {item.source ? (
                <>
                  Listings come from the <a href="https://publicapis.lol">public APIs directory</a>. Harbor keeps a copy so
                  search stays fast. A provider can change limits, price, or shut down, so check their site before you rely
                  on one.
                </>
              ) : (
                item.a
              )}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
