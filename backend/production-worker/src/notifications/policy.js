import { NOTIFICATION_CONFIG } from "./config.js";

export function canSendNotification({

  recipient,
  preferences,
  relationship,
  type

}) {

  if(

    !NOTIFICATION_CONFIG.enabled ||

    recipient?.eligible !== true ||

    recipient.suspended !== false ||

    recipient.ageGroup !== "adult" ||

    !Number.isFinite(recipient.validUntil) ||

    recipient.validUntil <= Date.now() ||

    preferences?.enabled !== true

  ) return false;

  if(type === "security") {

    return preferences.security === true;

  }

  if(

    relationship?.blockedBySender !== false ||

    relationship?.blockedByRecipient !== false

  ) return false;

  const allowed = {

    message:"messages",

    group_message:"groups",

    contact_request:"contacts",

    group_invitation:"groups",

    follow_request:"followers",

    tournament_room_ready:"tournaments"

  };

  return Boolean(

    allowed[type] &&

    preferences[allowed[type]] === true

  );

}
