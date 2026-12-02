export function compareRecoveryHashes(a,b) {

  if(
    typeof a !== "string" ||
    typeof b !== "string" ||
    !/^[a-f0-9]{64}$/.test(a) ||
    !/^[a-f0-9]{64}$/.test(b)
  ) {
    return false;
  }

  let difference = 0;

  for(let i=0;i<64;i++) {

    difference |=
      a.charCodeAt(i) ^ b.charCodeAt(i);

  }

  return difference === 0;

}
