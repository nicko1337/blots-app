import { useRef } from "react";
import ComposerElem from "~/components/composer/Composer";

export default function ComposerTest() {
  const isDirty = useRef<boolean>(false);

  return (
    <main>
      <h1>Composer test</h1>
      <ComposerElem isDirty={isDirty}></ComposerElem>
    </main>
  );
};
