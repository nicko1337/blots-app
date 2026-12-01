import { useEffect, useState } from "react";
import { Link } from "react-router";
import BasicScreen from "~/components/shared/BasicScreen";

export default function SignInCallback() {
  const [ isVisible, setIsVisible ] = useState(false);

  useEffect(() => {
    setTimeout(setIsVisible, 1000, true);
  }, [ ]);

  return (
    <main>
      <BasicScreen>
        <div className={isVisible ? "" : "invisible"}>
          <h1>Signing in...</h1>
          <p>If you're stuck on this screen, <Link to="/">click here to go home.</Link></p>
        </div>
      </BasicScreen>
    </main>
  );
};
