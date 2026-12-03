import { useRef } from "react";
import ComposerElem from "~/components/composer/Composer";
import FillPicker from "~/components/composer/FillPicker";

export default function ComposerTest() {
  const isDirty = useRef<boolean>(false);

  return (
    <main>
      <h1>Composer test</h1>
      <div className="w-lg">
        <ComposerElem isDirty={isDirty}></ComposerElem>
      </div>
      <div className="w-lg">
        <FillPicker></FillPicker>
      </div>
    </main>
  );
};
