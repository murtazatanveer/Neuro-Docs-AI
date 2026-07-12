import ModuleNavBar from "../../smart-qa/components/ModuleNavBar";

export default function MockInterviewPage() {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-light-bg-page dark:bg-dark-bg-page">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ModuleNavBar />

        <main className="smart-qa-scroll flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="mx-auto max-w-4xl">
            <h1 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">
              AI Mock Interview Simulator
            </h1>
            <p className="mt-2 text-sm text-light-text-secondary dark:text-dark-text-secondary">
              Practice interviews based on your own study material. This module
              will be available here soon.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
