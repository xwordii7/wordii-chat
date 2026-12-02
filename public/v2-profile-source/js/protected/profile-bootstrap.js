import {
  startProfilePage
} from "./profile.js";

await startProfilePage(async()=>{

  await import("../profile/profile.js?v=352");

  await import("../profile/admin-profile.js?v=385");

});
