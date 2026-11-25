import style from "./SwatchNoColor.module.css";

type SwatchNoColorProps = {
  onClick?: (event: React.MouseEvent) => void,
};

export default function SwatchNoColor({ onClick }: SwatchNoColorProps) {
  return (
    <div
      className={`${style.noColor}`}
      onClick={onClick}/>
  );
};
