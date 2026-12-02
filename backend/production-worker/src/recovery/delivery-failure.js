export async function handleRecoveryDeliveryFailure(
  store,challengeId
) {

  try {

    await store.cancelChallenge(
      challengeId
    );

  } catch {

    // Do not log OTP or account details.
    // Challenge still expires automatically.

  }

  return {
    delivered:false,
    error:"RECOVERY_DELIVERY_FAILED"
  };

}
