import Desktop from "@/components/Desktop";
import { site } from "@/content/site";

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <div className="sr-only">
        <h1>{site.name}: {site.role}</h1>
        <p>{site.intro}</p>
        <ul>{site.projects.map((p) => <li key={p.id}>{p.title}: {p.summary}</li>)}</ul>
      </div>
      <Desktop />
    </main>
  );
}
