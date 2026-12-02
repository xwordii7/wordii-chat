import { getPushConfig } from "./push-config.js";
import { canSendNotification } from "./policy.js";
import { createNotificationPayload } from "./payload.js";

export async function deliverNotification({
  env,
  event,
  recipient,
  preferences,
  relationship,
  trustedEventAuthorized=false,
  activeChatVerified=false
}) {

  const config = getPushConfig(env);

  if (!config.enabled ||
      trustedEventAuthorized !== true ||
      !event ||
      recipient?.uid !== event.recipientUid) {
    return {sent:false};
  }

  if (!canSendNotification({
    recipient,
    preferences,
    relationship,
    type:event.type
  })) {
    return {sent:false};
  }

  if (
    event.type === "message" &&
    activeChatVerified === true
  ) {
    return {
      sent:false,
      reason:"ACTIVE_CHAT"
    };
  }

  const payload = createNotificationPayload({
    type:event.type,
    eventId:event.id
  });

  const response = await fetch(
    "https://api.onesignal.com/notifications",
    {
      method:"POST",
      headers:{
        Authorization:"Key "+config.apiKey,
        "Content-Type":"application/json"
      },
      body:JSON.stringify({
        ...payload,
        app_id:config.appId,
        target_channel:"push",
        include_aliases:{
          external_id:[recipient.uid]
        }
      }),
      redirect:"error",
      signal:AbortSignal.timeout(15000)
    }
  );

  if (!response.ok) {
    throw new Error("PUSH_DELIVERY_FAILED");
  }

  const result = await response.json();

  return {
    accepted:typeof result.id === "string" &&
      result.id.length > 0
  };
}
