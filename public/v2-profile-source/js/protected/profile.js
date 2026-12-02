import {
  startProtectedPage
} from "../auth/protected-bootstrap.js";

export function startProfilePage(initialize,cleanup) {

  return startProtectedPage({

    page:"profile",

    initialize,

    cleanup

  });

}
