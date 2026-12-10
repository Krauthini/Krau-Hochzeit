import { useEffect, useRef, type ReactNode } from "react";
import Dialog from "../../components/Dialog";

export default function SafeDialog({ busy, children, ...props }: {
  busy: boolean;
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const preventCancel = (event: Event) => { if (busy) event.preventDefault(); };
    element.addEventListener("cancel", preventCancel, true);
    return () => element.removeEventListener("cancel", preventCancel, true);
  }, [busy]);
  return <div ref={ref}>
    <Dialog {...props}>{children}</Dialog>
  </div>;
}
