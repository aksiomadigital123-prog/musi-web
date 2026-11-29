import { MascotLoader } from "@/components/ui/MascotLoader";

export default function GlobalLoading() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-container items-center justify-center px-4 py-16">
      <div className="rounded-2xl border border-border bg-card/85 px-8 py-6 shadow-card backdrop-blur-sm">
        <MascotLoader
          expression="happy-waving"
          size="lg"
          text="Menyiapkan kabar Masisir..."
        />
      </div>
    </div>
  );
}
