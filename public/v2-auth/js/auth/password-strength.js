export function checkPasswordStrength(password) {

  let score = 0;

  if(password.length >= 8) score++;
  if(password.length >= 12) score++;
  if(/[a-z]/.test(password) &&
     /[A-Z]/.test(password)) score++;
  if(/[0-9]/.test(password)) score++;
  if(/[^a-zA-Z0-9]/.test(password)) score++;

  const labels = [
    "Very weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
    "Very strong"
  ];

  return {
    score,
    label:labels[score],
    percent:score*20,
    valid:password.length>=8 &&
          password.length<=128
  };

}
