import { EmptyState } from '@/components/ui/empty-state';
import { getDefaultWorkspace, listWorkspacePrompts } from '@/lib/db/queries';

export default async function PromptsPage() {
  const workspace = await getDefaultWorkspace();

  if (!workspace) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <EmptyState
          title="No workspace available"
          description="Create or seed a workspace first, then prompts will appear here."
        />
      </main>
    );
  }

  const prompts = await listWorkspacePrompts(workspace.id);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Prompt Intelligence</h1>
      <p className="mt-2 text-sm text-aurix-muted">High-value prompts sorted by commercial value and recency.</p>

      {prompts.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No prompts yet" description="Import or create prompts to start recommendation tracking." />
        </div>
      ) : (
        <section className="surface mt-8 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-aurix-border bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium">Prompt</th>
                <th className="px-4 py-3 font-medium">Intent</th>
                <th className="px-4 py-3 font-medium">Commercial Value</th>
              </tr>
            </thead>
            <tbody>
              {prompts.map((prompt) => (
                <tr key={prompt.id} className="border-b border-aurix-border/70 last:border-0">
                  <td className="px-4 py-3">{prompt.text}</td>
                  <td className="px-4 py-3 capitalize">{prompt.intentType}</td>
                  <td className="px-4 py-3">{prompt.commercialValue}/5</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
