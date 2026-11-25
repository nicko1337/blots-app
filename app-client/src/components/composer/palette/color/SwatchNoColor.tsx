import style from "./SwatchNoColor.module.css";

type SwatchNoColorProps = {
  onClick?: (event: React.MouseEvent) => void,
};

export default function SwatchNoColor({ onClick }: SwatchNoColorProps) {
  return (
    <div
      className={`outline-3 outline-solid outline-inactive ${style.noColor}`}
      onClick={onClick}/>
  );
};
