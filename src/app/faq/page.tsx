import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
};

const questions = [
  {
    q: "What is an API?",
    a: "It’s how one app asks another app for something. Think of a weather app. It doesn’t measure the sky. It asks a weather service, and that service sends the forecast back.",
  },
  {
    q: "What are APIs used for?",
    a: "Mostly to borrow something someone else already built. A map, a login, a price, a song list, today’s news. You don’t have to make that part yourself.",
  },
  {
    q: "What is a public API?",
    a: "The people who made it published it so others can use it. A lot of the ones here are free to try. Some still want you to make an account first.",
  },
  {
    q: "What does “No key” mean?",
    a: "You don’t need a signup code. The link is enough to try it. They can still slow you down if you ask too many times.",
  },
  {
    q: "What does “API key” mean?",
    a: "A private code they give you after you sign up. You send it along so they know the request is yours. Treat it like a password, and don’t paste it where other people can see it.",
  },
  {
    q: "What is OAuth?",
    a: "A sign-in handshake. Instead of handing an app your password, you log in at the real service, like Google, and it tells the app, “This person said yes, and only for these things.” The app gets a temporary pass, not your password.",
  },
  {
    q: "What does HTTPS mean?",
    a: "The conversation is locked while it travels, so someone on the same network can’t just read it. If a listing says HTTPS, that lock is available. The Connection menu can hide the ones that don’t offer it.",
  },
  {
    q: "What does “CORS open” mean?",
    a: "Browsers are picky about which websites can talk to an API directly. CORS open means a page in the browser is allowed to call it. If it isn’t open, the call can still work from a server you run. The browser is what says no.",
  },
  {
    q: "How do I use an API I find here?",
    a: "Open the docs link on the listing. It may say Docs, Free docs, or Paid docs. That page is from the people who made it, and it shows the link to use and what you get back. If it needs a key or a sign-in, do that on their site first. Harbor only helps you find it.",
  },
  {
    q: "What happens when I favorite an API?",
    a: "The star next to its name turns yellow, and it stays on your account so you can find it later. Harbor doesn’t run the API for you.",
  },
  {
    q: "How do I narrow the list?",
    a: "Search, or choose All APIs in the top bar. Then use Price, Sign-in, Connection, and All categories. Price is Free, Free+, or Paid. Sign-in is No key, API key, or OAuth. Connection is HTTPS, CORS open, or both. All categories limits the list to one topic. Clear filters removes those choices and leaves your search words alone. The die beside the search box picks one API at random.",
  },
  {
    q: "What do Free, Free+, and Paid mean?",
    a: "Free means you can use it without buying a plan. Paid means the provider charges. Free+ means there is a free version and a paid version. On the homepage, the Free, Free+, and Paid buttons filter the category boxes. After you search, or open All APIs, the Price menu filters the list the same way.",
  },
  {
    q: "Where does the list come from?",
    a: "We take it from the public APIs directory and keep our own copy, so search doesn’t have to wait on them. Each API’s owners can change the rules, start charging, or take it down. If you plan to build on one, read their site.",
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
                  We keep our own copy of the <a href="https://publicapis.lol">public APIs directory</a>, plus paid
                  listings from a <a href="https://github.com/Bigibyte/apis-collection">public catalog</a>, so search
                  doesn’t have to wait on them. Each API’s owners can change the price or take it down. If you plan to
                  build on one, read their site.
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
