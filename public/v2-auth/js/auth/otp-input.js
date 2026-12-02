export function createOTPInputs(container,length=6) {

  const inputs = [];

  container.replaceChildren();

  for(let i=0;i<length;i++) {

    const input = document.createElement("input");

    input.type = "text";
    input.inputMode = "numeric";
    input.maxLength = 1;
    input.autocomplete =
      i === 0 ? "one-time-code" : "off";

    input.setAttribute(
      "aria-label",
      `Digit ${i+1}`
    );

    input.addEventListener("input",()=>{

      input.value = input.value
        .replace(/\D/g,"")
        .slice(0,1);

      input.classList.toggle(
        "filled",
        Boolean(input.value)
      );

      if(input.value && inputs[i+1]) {
        inputs[i+1].focus();
      }

    });

    input.addEventListener("keydown",event=>{

      if(
        event.key === "Backspace" &&
        !input.value &&
        inputs[i-1]
      ) {
        inputs[i-1].focus();
      }

    });

    input.addEventListener("paste",event=>{

      event.preventDefault();

      const digits = (
        event.clipboardData?.getData("text") || ""
      ).replace(/\D/g,"").slice(0,length);

      inputs.forEach((field,index)=>{

        field.value = digits[index] || "";

        field.classList.toggle(
          "filled",
          Boolean(field.value)
        );

      });

      inputs[Math.min(digits.length,length-1)]
        ?.focus();

    });

    inputs.push(input);
    container.appendChild(input);

  }

  return {

    getCode() {
      return inputs.map(input=>input.value).join("");
    },

    clear() {
      inputs.forEach(input=>{
        input.value = "";
        input.classList.remove("filled");
      });
      inputs[0]?.focus();
    }

  };

}
