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
        <form
          onSubmit={onFormSubmitEvent}
          className={
            "flex flex-col w-full p-4 gap-4 items-center " +
            "items-center [&>*]:w-sm [&>*]:max-w-full [&>input]:block"
          }
        >
          <input
            name={USER_ID_NAME}
            autoComplete="username"
            type="text"
            placeholder="example.bsky.social"
            required></input>
          <input
            type="submit"
            disabled={client.state === "unavailable" || client.state === "loading"}
            value="Sign in"></input>
        </form>
      </BasicScreen>
    </main>
  );
};
