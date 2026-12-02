import type { ReactNode } from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFDDD4] bg-white/70 px-6 py-14 text-center">
      {icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F2F0EA] text-[#5C5B57]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-[#161615]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#5C5B57]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
