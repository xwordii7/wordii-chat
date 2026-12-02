import {
  startProtectedPage
} from "../auth/protected-bootstrap.js";

export function startSettingsPage(initialize,cleanup) {

  return startProtectedPage({

    page:"settings",

    initialize,

    cleanup

  });

}
