type SwatchAddColorProps = {
  onClick?: (event: React.MouseEvent) => void,
};

export default function SwatchAddColor({ onClick }: SwatchAddColorProps) {
  const onClickEvent = onClick ? (event: React.MouseEvent) => { event.stopPropagation(); onClick(event); } : undefined;

  return (
    <div
      className="rounded-full cursor-pointer aspect-square m-2 sm:m-3 md:m-4 outline-3 outline-dashed outline-inactive"
      onClick={onClickEvent}/>
  );
};
