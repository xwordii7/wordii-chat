export function normalizePhoneNumber(raw) {

  let phone = String(raw || "")
    .trim()
    .replace(/[\s()-]/g,"");

  if (/^[6-9][0-9]{9}$/.test(phone)) {
    phone = "+91" + phone;
  }

  if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) {
    throw new Error("Enter a valid mobile number.");
  }

  return phone;

}

export function maskPhoneNumber(phone) {

  if (!phone || phone.length < 7) {
    return "Not linked";
  }

  return phone.slice(0,3) +
    " •••••• " + phone.slice(-4);

}
