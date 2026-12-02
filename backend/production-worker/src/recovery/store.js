
import {
  createChallengeDirectory
} from "./challenge-directory.js";

import {
  cleanupChallengeRoute
} from "./challenge-cleanup.js";

import { createClientQuota } from "./client-quota.js";

import { prepareRecoveryChallenge } from "./prepare.js";
import { createChallengeStorage } from "./challenge-storage.js";
import { verifyRecoveryChallenge } from "./verify.js";
import { invalidateRecoveryChallenge } from "./invalidate.js";
import { getRecoverySecret } from "./secret.js";

import { DurableObject } from "cloudflare:workers";

import {
  createRecoveryQuota
} from "./quota.js";

import {
  createRecoveryStorage
} from "./storage.js";

import {
  cleanupRecoveryStorage
} from "./cleanup.js";

export class RecoveryStore extends DurableObject {

  constructor(ctx,env) {

    super(ctx,env);

    this.storage = ctx.storage;
    this.env = env;

    this.quota =
      createRecoveryQuota(this.storage);

    this.recovery =
      createRecoveryStorage(this.storage);

  }

  async reserveRequest() {

    if (
      this.env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      return {allowed:false};
    }

    return this.quota.reserve();

  }


  async createChallenge(uid,method) {

    if (
      this.env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      throw new Error("RECOVERY_DISABLED");
    }

    const secret = getRecoverySecret(this.env);

    const quota = await this.quota.reserve();

    if (!quota.allowed) {
      return quota;
    }

    const prepared = await prepareRecoveryChallenge(
      secret,uid,method
    );

    const challenges = createChallengeStorage(
      this.storage
    );

    await challenges.save(prepared.state);

    await this.storage.setAlarm(
      Date.now() + 86400000
    );

    // Internal backend use only.
    // Never expose this result directly through HTTP.

    return {
      allowed:true,
      otp:prepared.otp,
      challengeId:prepared.state.challengeId,
      expiresAt:prepared.state.expiresAt,
      resendAt:prepared.state.resendAt
    };

  }


  async verifyChallenge(challengeId,otp) {

    if (
      this.env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      return {verified:false};
    }

    if (
      typeof challengeId !== "string" ||
      !/^[a-f0-9]{64}$/.test(challengeId)
    ) {
      return {verified:false};
    }

    return verifyRecoveryChallenge(
      this.storage,
      getRecoverySecret(this.env),
      challengeId,
      otp
    );

  }


  async cancelChallenge(challengeId) {

    if (
      this.env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      return {ok:false};
    }

    return invalidateRecoveryChallenge(
      this.storage,
      challengeId
    );

  }


  async reserveClientRequest(action) {

    if (
      this.env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      return {allowed:false};
    }

    const quota = createClientQuota(
      this.storage
    );

    return quota.reserve(action);

  }


  async registerChallengeRoute(accountKey,expiresAt) {

    if (
      this.env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      return false;
    }

    const directory = createChallengeDirectory(
      this.storage
    );

    const registered = await directory.register(
      accountKey,expiresAt
    );

    if(registered) {
      await this.storage.setAlarm(expiresAt);
    }

    return registered;

  }

  async resolveChallengeRoute() {

    if (
      this.env.PASSWORD_RECOVERY_ENABLED !== "true"
    ) {
      return null;
    }

    return createChallengeDirectory(
      this.storage
    ).resolve();

  }

  async removeChallengeRoute() {

    await createChallengeDirectory(
      this.storage
    ).remove();

    return {ok:true};

  }

  async cleanup() {

    await cleanupRecoveryStorage(
      this.storage
    );

    return {ok:true};

  }

  async alarm() {

    await cleanupRecoveryStorage(
      this.storage
    );

    await cleanupChallengeRoute(
      this.storage
    );

  }

}
