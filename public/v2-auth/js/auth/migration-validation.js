export function validateMigrationForm(data) {

  const firstName = String(
    data.firstName || ""
  ).trim();

  const surname = String(
    data.surname || ""
  ).trim();

  if(!firstName || firstName.length > 40) {
    throw new Error("Enter a valid first name.");
  }

  if(surname.length > 40) {
    throw new Error("Enter a valid surname.");
  }

  const dob = String(data.dob || "");

  if(!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    throw new Error("Enter your date of birth.");
  }

  const birth = new Date(dob+"T00:00:00Z");
  const now = new Date();

  if(
    !Number.isFinite(birth.getTime()) ||
    birth.toISOString().slice(0,10) !== dob ||
    birth > now
  ) {
    throw new Error("Invalid date of birth.");
  }

  let age =
    now.getUTCFullYear() -
    birth.getUTCFullYear();

  if(
    now.getUTCMonth() < birth.getUTCMonth() ||
    (
      now.getUTCMonth() === birth.getUTCMonth() &&
      now.getUTCDate() < birth.getUTCDate()
    )
  ) age--;

  if(age < 13 || age > 120) {
    throw new Error("Age eligibility not met.");
  }

  if(age < 18) {
    throw new Error(
      "Parent or guardian consent is required."
    );
  }

  if(!["","male","female","other"].includes(data.gender)) {
    throw new Error("Invalid gender selection.");
  }

  if(
    data.acceptedTerms !== true ||
    data.acceptedPrivacy !== true
  ) {
    throw new Error(
      "Please accept Terms and Privacy Policy."
    );
  }

  return {
    firstName,
    surname,
    dob,
    gender:data.gender,
    acceptedTerms:true,
    acceptedPrivacy:true
  };

}
