import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryNames, categoryExamples } from "../../../lib/examples";

type Params = { category: string };

export function generateStaticParams() {
  return Object.keys(categoryNames).map((category) => ({ category }));
}

export function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  return params.then(({ category }) => ({
    title: categoryNames[category] ? `${categoryNames[category]} examples` : "Examples",
  }));
}

export default async function ExamplesPage({ params }: { params: Promise<Params> }) {
  const { category } = await params;
  const name = categoryNames[category];
  if (!name) notFound();
  const examples = categoryExamples(category);

  return (
    <section className="examples">
      <p className="examples-back">
        <Link href={`/?category=${category}`}>Back to {name}</Link>
      </p>
      <h1 className="page-title">{name}</h1>
      <p className="status">Public projects and sites that use APIs in this category.</p>
      {examples.length === 0 ? (
        <p className="status">No public examples for this category yet.</p>
      ) : (
        <ul className="example-list">
          {examples.map((item) => (
            <li key={item.url}>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.name}
              </a>
              <p>{item.blurb}</p>
              <p className="example-uses">Uses {item.uses}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
