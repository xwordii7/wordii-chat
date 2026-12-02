export function createProfileActions({

  container,
  user,
  onRequest,
  onFollow,
  onMessage,
  onStatus=()=>{}

}) {

  let pending = false;

  const buttons = document.createElement("div");

  buttons.className = "profile-contact-actions";

  function addButton(label,handler) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;

    button.disabled = typeof handler !== "function";

    button.onclick = async()=>{

      if(pending) return;

      pending = true;

      button.disabled = true;

      try {

        await handler(user);

      } catch {

        onStatus("Action unavailable. Try again.");

      } finally {

        pending = false;

        button.disabled = false;

      }

    };

    buttons.append(button);

    return button;

  }

  if(user.contactStatus === "CONNECTED") {

    addButton("Message",onMessage);

  } else if(user.contactStatus === "PENDING") {

    const button = addButton("Request pending",null);

    button.disabled = true;

  } else {

    addButton("Add contact",onRequest);

  }

  addButton("Follow",onFollow);

  container.replaceChildren(buttons);

  return {

    dispose() {

      buttons.remove();

    }

  };

}
