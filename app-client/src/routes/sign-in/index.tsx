import type React from "react";
import BasicScreen from "~/components/shared/BasicScreen";
import { useClientContext, type Client } from "~/contexts/client";

export default function SignIn() {
  const USER_ID_NAME = "username";
  const client = useClientContext();

  function onFormSubmitEvent(event: React.SubmitEvent): void {
    event.preventDefault();

    const userIdInput = event.target.elements.namedItem(USER_ID_NAME)! as HTMLInputElement;
    const userId = userIdInput.value;
    let prom: Promise<Client>;

    switch(client.state) {
      case "unavailable":
      case "loading":
        // Do nothing -- should be disabled anyway
        return;
      case "success":
        prom = client.signOut();
        break;
      case "ready":
        // Do main work after switch statement
        prom = Promise.resolve(client);
        break;
      default:
        let _: never = client;
        throw new Error("Unrecognized client state!");
    }

    // TODO ideally this would show an error in the HTML itself
    prom
      .then(client => client.signIn!(userId))
      .catch(alert);
  }

  return (
    <main>
      <BasicScreen>
        <h1>Sign in</h1>
        <form onSubmit={onFormSubmitEvent}>
          <input
            className="!rounded-tr-none !rounded-br-none !border-r-0"
            name={USER_ID_NAME}
            autoComplete="username"
            type="text"
            placeholder="example.bsky.social"
            required></input>
          <input
            className="!rounded-tl-none !rounded-bl-none"
            type="submit"
            disabled={client.state === "unavailable" || client.state === "loading"}></input>
        </form>
      </BasicScreen>
    </main>
  );
};
