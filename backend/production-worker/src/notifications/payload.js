const messages = Object.freeze({

  tournament_room_ready:
    "Your tournament room is ready. Open Wordii Chat to view details.",


  message:"You have a new message",

  group_message:"You have a new group message",

  contact_request:"You have a new contact request",

  group_invitation:"You have a new group invitation",

  follow_request:"You have a new follow request",

  security:"Review your account security"

});

export function createNotificationPayload({

  type,
  eventId

}) {

  if(!Object.hasOwn(messages,type)) {

    throw new Error("INVALID_NOTIFICATION");

  }

  if(typeof eventId !== "string" ||
     !/^[a-zA-Z0-9_-]{1,128}$/.test(eventId)) {

    throw new Error("INVALID_EVENT");

  }

  return {

    headings:{en:"Wordii Chat"},

    contents:{en:messages[type]},

    data:{
      type,
      eventId
    }

  };

}
