export const REPORT_REASONS = Object.freeze([
  {id:"harassment",label:"Bullying or harassment"},
  {id:"spam",label:"Spam or scam"},
  {id:"sexual",label:"Inappropriate sexual content"},
  {id:"violence",label:"Violence or threats"},
  {id:"child_safety",label:"Child safety concern"},
  {id:"privacy",label:"Privacy violation"},
  {id:"hate",label:"Hateful content"},
  {id:"other",label:"Something else"}
]);

export function validateStoryReport({
  storyId,reason,details=""
}) {
  if (typeof storyId !== "string" ||
      !storyId || storyId.length>150) {
    throw new Error("Invalid story");
  }

  if (!REPORT_REASONS.some(item=>item.id===reason)) {
    throw new Error("Select a report reason");
  }

  if (typeof details !== "string" ||
      details.length>500) {
    throw new Error("Maximum 500 characters");
  }

  return {
    storyId,
    reason,
    details:details.trim()
  };
}

export const STORY_SAFETY = Object.freeze({
  reportingEnabled:false,
  liveBlockingEnabled:false,
  anonymousToReportedUser:true,
  requireAuthentication:true,
  requireServerValidation:true,
  maxReportDetails:500
});
