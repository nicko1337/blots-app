import type React from "react";

type BasicScreenProps = {
  children: React.ReactNode,
};

export default function BasicScreen({ children }: BasicScreenProps) {
  return (
    <div className="flex flex-row items-center h-dvh">
      <div className="w-full text-center">
        {children}
      </div>
    </div>
  );
};
