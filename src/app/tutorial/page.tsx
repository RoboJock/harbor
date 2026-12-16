import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tutorial",
};

function Video({ id, title }: { id: string; title: string }) {
  return (
    <div className="video">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
}

const steps = [
  {
    title: "The basic move",
    body: "An API call is a question sent to a web address. The service answers with data, usually a chunk of text called JSON. On Harbor, open a listing and click Docs. That page is the real instruction sheet: the address to call, what you can ask for, and what comes back.",
  },
  {
    title: "The kinds you’ll run into",
    body: "Most APIs here work the same way. You call a web address and read the answer. What changes is how they know it’s you.",
  },
];

export default function TutorialPage() {
  return (
    <section className="tutorial">
      <h1 className="page-title">Tutorial</h1>
      <p className="status">How to use an API in a project, and how to hand that job to an AI.</p>
      <div className="tutorial-list">
        {steps.map((item) => (
          <article key={item.title}>
            <h2>{item.title}</h2>
            <p>{item.body}</p>
            {item.title === "The basic move" ? (
              <Video id="-0MmWEYR2a8" title="What is an API? Explained in 3 minutes, by Postman" />
            ) : null}
          </article>
        ))}

        <article>
          <h2>No key</h2>
          <p>
            The address is enough. You can try it from a script or a webpage. They may still slow you down if you ask too
            often.
          </p>
        </article>

        <article>
          <h2>API key</h2>
          <p>
            You sign up and they give you a private code. You send that code with each request. Keep it in an environment
            file on your computer, not in the code you publish and not in a public webpage.
          </p>
        </article>

        <article>
          <h2>OAuth</h2>
          <p>
            This one is for acting as a person. The user signs in at the real service, and your app gets a temporary pass
            instead of their password. “Sign in with Google” is the familiar version. Follow that API’s docs for the sign-in
            steps. Don’t invent a shortcut that asks for their password.
          </p>
          <Video id="THs9QUUXVhk" title="OAuth 2 explained in very simple terms" />
        </article>

        <article>
          <h2>A website</h2>
          <p>
            A page in the browser can call the API with <code>fetch</code> when the listing says CORS open. If CORS is not
            open, the browser will block it. Call it from a small server you control, then let the page talk to your server.
          </p>
          <pre>
            <code>{`const response = await fetch("https://example.com/api");
const data = await response.json();`}</code>
          </pre>
          <p>Swap in the real address from the docs. If it needs a key, don’t put the key in this page. Call your own server instead, and let the server attach the key.</p>
          <Video id="cuEtnrL9-H0" title="Learn Fetch API in 6 minutes, by Web Dev Simplified" />
          <Video id="4KHiSt0oLJ0" title="CORS in 100 seconds, by Fireship" />
        </article>

        <article>
          <h2>A server, script, or app</h2>
          <p>
            A backend, a phone app, or a script on your computer isn’t blocked by CORS. The same address works. Read the key
            from the environment, send the request, and use the JSON that comes back. Start with one call that you can see
            succeed, then build the screen or the feature around that.
          </p>
        </article>

        <article>
          <h2>Ask an AI to do it</h2>
          <p>You can hand the work to an agent. Give it the facts it would otherwise guess.</p>
          <ol>
            <li>Paste the Docs link from the Harbor listing.</li>
            <li>Say what you want. “Show today’s weather for a city the user types.”</li>
            <li>Say where the code lives: a website, a server, a script, or a phone app.</li>
            <li>Say whether the listing is No key, API key, or OAuth.</li>
            <li>If it needs a key, tell the agent to read it from an environment variable. Don’t paste the key into the chat if you can avoid it.</li>
            <li>If it’s a website and CORS is not open, say so. Ask for a server call instead of a browser call.</li>
            <li>Ask for one small working call first. After that succeeds, ask it to wire the result into the project.</li>
          </ol>
          <p>
            A prompt can be this plain: “Use the API at this docs link. It’s an API key, kept in an environment variable
            named WEATHER_KEY. This is a website, and CORS is not open, so call it from the server. Return today’s forecast
            for a city.”
          </p>
          <Video id="mc74yxK0mUk" title="How to add any API to your app, even if you can't code" />
        </article>
      </div>
    </section>
  );
}
