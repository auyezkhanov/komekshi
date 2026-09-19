import { ReactNode } from "react";
import {
  IconBolt,
  IconPackage,
  IconSofa,
  IconSparkles,
  IconTool,
  IconVacuumCleaner,
} from "@tabler/icons-react";

const SERVICE_ICONS = [IconVacuumCleaner, IconTool, IconBolt, IconSparkles, IconPackage, IconSofa];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex min-h-screen flex-col lg:flex-row"
      style={{ minHeight: "100svh" }}
    >
      <aside className="hidden w-[42%] max-w-lg flex-col justify-between bg-brand-900 p-12 text-brand-50 lg:flex">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-base font-bold text-brand-900">
            K
          </div>
          <span className="font-display text-lg font-bold text-white">Komekshi</span>
        </div>

        <div>
          <p className="font-display text-3xl font-bold leading-tight text-white">
            Мастера рядом, когда они нужны
          </p>
          <p className="mt-3 max-w-sm text-brand-100">
            Клининг, ремонт, красота и другие услуги — находите проверенного мастера в своём городе
            за пару минут.
          </p>
          <div className="mt-6 flex gap-2">
            {SERVICE_ICONS.map((Icon, i) => (
              <span
                key={i}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10"
              >
                <Icon size={22} stroke={1.75} />
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs text-brand-200">© {new Date().getFullYear()} Komekshi</p>
      </aside>

      <div
        className="flex flex-1 items-center justify-center px-5 py-6 sm:px-8 lg:px-12"
        style={{
          background:
            "radial-gradient(circle at 88% 0%, var(--color-brand-200) 0%, transparent 55%), " +
            "radial-gradient(circle at 4% 100%, var(--color-brand-100) 0%, transparent 55%), " +
            "var(--color-paper)",
        }}
      >
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
