import ComposerElem from "~/components/composer/Composer";

export default function Composer() {
  return (
    <>
      <h1>Composer test</h1>
      <ComposerElem canvasWidth="500px" isParentRounded={false}></ComposerElem>
    </>
  );
};
