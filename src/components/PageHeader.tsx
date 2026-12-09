import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  action?: ReactNode;
}

export default function PageHeader({ title, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <h1 className="min-w-0 font-serif text-2xl leading-tight sm:text-3xl">{title}</h1>
      {action}
    </div>
  );
}
