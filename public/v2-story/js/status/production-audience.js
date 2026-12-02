
export function mapProductionAudience(
 audience, friendIds, closeIds
) {
 const friends = [...new Set(friendIds)];

 switch (audience) {
  case "contacts":
   return { viewers: friends };

  case "close_friends": {
   const viewers = [...new Set(closeIds)]
     .filter(id => friends.includes(id));

   if (!viewers.length) {
    throw new Error("Select close friends first.");
   }

   return { viewers, close: true };
  }

  case "private":
   return { viewers: [] };

  default:
   throw new Error("Invalid story audience.");
 }
}
