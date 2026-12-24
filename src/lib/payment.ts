import type { PaymentInitiateResponse } from "./types";

export function submitPayment(response: PaymentInitiateResponse) {
  if (response.fields && Object.keys(response.fields).length > 0) {
    if (!response.form_url) throw new Error("Unexpected payment response.");
    const form = document.createElement("form");
    form.method = "POST";
    form.action = response.form_url;
    for (const [name, value] of Object.entries(response.fields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
  } else if (response.payment_url) {
    window.location.href = response.payment_url;
  } else if (response.form_url) {
    window.location.href = `${response.form_url}${response.form_url.includes("?") ? "&" : "?"}provider=${response.provider}`;
  } else {
    throw new Error("Unexpected payment response.");
  }
}
