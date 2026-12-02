import {
  startSettingsPage
} from "./settings.js";

await startSettingsPage(async()=>{

  await import("../settings/settings.js?v=526");

});
