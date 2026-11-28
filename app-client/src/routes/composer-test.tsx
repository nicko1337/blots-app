import { useRef } from "react";
import ComposerElem from "~/components/composer/Composer";

export default function ComposerTest() {
  const isDirty = useRef<boolean>(false);

  return (
    <>
      <h1>Composer test</h1>
      <ComposerElem canvasWidth="500px" isParentRounded={false} isDirty={isDirty}></ComposerElem>
    </>
  );
};
