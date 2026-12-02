export function getMessageError(error) {

  switch(error?.message) {

    case "RATE_LIMITED":

      return {
        status:429,
        code:"RATE_LIMITED",
        message:"Please wait before sending more messages."
      };

    case "REQUEST_CONFLICT":

      return {
        status:409,
        code:"REQUEST_CONFLICT",
        message:"Message request conflict."
      };

    case "INVALID_MESSAGE":
    case "INVALID_MESSAGE_LENGTH":
    case "INVALID_REQUEST_ID":
    case "INVALID_CHAT":
    case "INVALID_REPLY":

      return {
        status:400,
        code:"INVALID_REQUEST",
        message:"Invalid message request."
      };

    case "UNAUTHORIZED":

      return {
        status:401,
        code:"UNAUTHORIZED",
        message:"Please sign in again."
      };

    case "ACCESS_DENIED":
    case "MESSAGE_NOT_ALLOWED":
    case "ACCOUNT_UNAVAILABLE":
    case "CHAT_UNAVAILABLE":
    case "RELATIONSHIP_UNAVAILABLE":
    case "REPLY_UNAVAILABLE":

      return {
        status:403,
        code:"MESSAGE_NOT_ALLOWED",
        message:"This message cannot be sent."
      };

    default:

      return {
        status:503,
        code:"SERVICE_UNAVAILABLE",
        message:"Messaging is temporarily unavailable."
      };

  }

}
