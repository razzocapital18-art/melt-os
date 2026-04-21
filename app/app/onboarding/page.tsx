import { OnboardingForm } from './onboarding-form';

export default function OnboardingPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <section className="surface p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-aurix-muted">Aurix Setup</p>
        <h1 className="mt-3 text-2xl font-semibold">Create your first workspace</h1>
        <p className="mt-2 text-sm text-aurix-muted">
          This initializes your workspace, owner membership, and primary domain so recommendation tracking can start.
        </p>

        <div className="mt-8">
          <OnboardingForm />
        </div>
      </section>
    </main>
  );
}
