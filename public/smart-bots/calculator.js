export function calculate(text){

 const match=text.match(
  /^\/calc\s+(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)$/
 );

 if(!match){
  return "Usage: /calc 25 * 4";
 }

 const a=Number(match[1]);
 const b=Number(match[3]);
 const op=match[2];

 if(!Number.isFinite(a)||
    !Number.isFinite(b)){
  return "Invalid number.";
 }

 if(op==="/"&&b===0){
  return "Cannot divide by zero.";
 }

 const result={
  "+":()=>a+b,
  "-":()=>a-b,
  "*":()=>a*b,
  "/":()=>a/b
 }[op]();

 return Number.isFinite(result)
  ?"Answer: "+result
  :"Result out of range.";
}
