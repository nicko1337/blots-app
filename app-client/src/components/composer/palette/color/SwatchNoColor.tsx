type SwatchNoColorProps = {
  onClick?: (event: React.MouseEvent) => void,
};

export default function SwatchNoColor({ onClick }: SwatchNoColorProps) {
  const onClickEvent = onClick ? (event: React.MouseEvent) => { event.stopPropagation(); onClick(event); } : undefined;

  return (
    <div
      className="aspect-square"
      onClick={onClickEvent}/>
  );
};
