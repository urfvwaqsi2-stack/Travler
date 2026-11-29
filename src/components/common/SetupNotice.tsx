import { AlertTriangle, KeyRound } from 'lucide-react';

interface SetupNoticeProps {
  title: string;
  message: string;
  requiredEnv?: string[];
  provider?: string;
}

export function SetupNotice({ title, message, requiredEnv = [], provider }: SetupNoticeProps) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-[#E88AB4] bg-[#FFF8FB] p-5 text-[#24212A] shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8C8DC] text-[#C13D79]">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-sans text-base font-semibold text-[#24212A]">{title}</h3>
            {provider && (
              <span className="rounded-full bg-[#F8C8DC]/70 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider text-[#C13D79]">
                {provider}
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed text-[#24212A]/85">{message}</p>
          {requiredEnv.length > 0 && (
            <div className="pt-1">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C13D79]">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                Required Environment Variables
              </p>
              <div className="flex flex-wrap gap-2">
                {requiredEnv.map((envKey) => (
                  <code
                    key={envKey}
                    className="rounded-lg border border-[#F2DCE6] bg-white px-2.5 py-1 text-xs font-semibold text-[#24212A]"
                  >
                    {envKey}
                  </code>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
