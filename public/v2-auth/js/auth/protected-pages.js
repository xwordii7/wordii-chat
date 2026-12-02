export const PROTECTED_PAGES = Object.freeze({

  home:true,
  chat:true,
  profile:true,
  settings:true,
  notifications:true,
  calls:true,
  status:true,
  connect:true

});

export function isProtectedPage(name) {

  return Object.hasOwn(
    PROTECTED_PAGES,name
  ) && PROTECTED_PAGES[name] === true;

}
