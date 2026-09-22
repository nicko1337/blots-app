import type React from "react";
import Button from "./Button";

type ThirdButtonProps = {
  style: React.CSSProperties;
};

export default function ThirdButton({ style }: ThirdButtonProps) {
  return (
    <Button style={style}>
      {"..."}
    </Button>
  );
};
