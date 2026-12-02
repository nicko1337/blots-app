type SwatchNoColorProps = {
  onClick?: (event: React.MouseEvent) => void,
};

export default function SwatchNoColor({ onClick }: SwatchNoColorProps) {
  return (
    <div
      className="rounded-full cursor-pointer w-full aspect-square m-3 md:m-4 outline-3 outline-solid outline-inactive"
      onClick={onClick}/>
  );
};
