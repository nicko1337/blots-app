import type { Ref } from "react";
import type React from "react";

type TextItemProps = {
  children: React.ReactNode,
  ref?: Ref<HTMLDivElement>,
};

export default function TextItem({ children, ref }: TextItemProps) {
  return (
    <div className="round-content p-4 text-center bg-inactive" ref={ref}>{children}</div>
  )
};
