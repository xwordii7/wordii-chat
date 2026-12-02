export function canViewProfile({
  viewer,
  owner,
  relationship
}) {

  if(!viewer?.uid || !owner?.uid) {
    return false;
  }

  if(
    viewer.eligible !== true ||
    owner.eligible !== true
  ) {
    return false;
  }

  if(viewer.uid === owner.uid) {
    return true;
  }

  if(
    relationship?.blockedByViewer !== false ||
    relationship?.blockedByOwner !== false
  ) {
    return false;
  }

  if(
    !["teen","adult"].includes(owner.ageGroup) ||
    !["teen","adult"].includes(viewer.ageGroup)
  ) {
    return false;
  }

  if(
    owner.ageGroup === "teen" ||
    viewer.ageGroup === "teen"
  ) {

    return relationship.mutuallyApproved === true;

  }

  return (

    owner.privacy?.isPublic === true ||

    relationship.mutuallyApproved === true

  );

}
