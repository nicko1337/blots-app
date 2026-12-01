import type React from "react";

type ButtonProps = {
  children?: React.ReactNode;
  className?: string;
};

export default function Button({ children, className = "" }: ButtonProps) {
  return (
    <button className={`initial-display bordered-content w-full aspect-square cursor-pointer ${className}`}>
      {children}
    </button>
  );
};
