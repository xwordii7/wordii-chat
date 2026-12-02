import { runTournamentScheduler } from "./tournament/scheduler.js";
import { handleExtendedAPI } from "./tournament/extended-api.js";
import { handleTournamentAPI } from "./tournament/api.js";
import { handleAdminStatus } from "./admin/status-endpoint.js";
import { handleContactInbox } from "./contacts/inbox-endpoint.js";
import { handleUserSearch } from "./contacts/search-endpoint.js";
import { handleContactRequest } from "./contacts/request-endpoint.js";

import { handleGuardianRequest } from "./guardian/controller.js";

import { handleBlockUpdate } from "./account-security/block-endpoint.js";
import { handleBlockedList } from "./account-security/block-list.js";
import {
  handleMediaInit
} from "./media/init-endpoint.js";

import {
  handleMediaUpload
} from "./media/upload-endpoint.js";

import { handleMessageAction } from "./messages/message-action-endpoint.js";
import { handleMessageSend } from "./messages/endpoint.js";
import { handleMessageHistory } from "./messages/history-endpoint.js";
import { handleMessageEdit } from "./messages/edit-endpoint.js";
import { handleMessageReceipt } from "./messages/receipt-endpoint.js";
import { handleReceiptRead } from "./messages/receipt-read-endpoint.js";
import { handleTyping } from "./messages/typing-endpoint.js";
import { handleDirectChat } from "./messages/direct-chat-endpoint.js";
import { handleChatList } from "./messages/chat-list-endpoint.js";
import { handleMarkRead } from "./messages/mark-read-endpoint.js";

import {
  handleProfileMigration
} from "./migration/endpoint.js";

import {
  handleAccountAccess
} from "./login/account-access.js";


import { handleRecoveryRoute } from "./recovery/router.js";
import { isRecoveryRoute } from "./recovery/routes.js";

export { RecoveryStore } from "./recovery/store.js";
import { handleUsernameLogin } from "./login/route.js";
import { activateProfile } from "./profile-service.js";
import { checkUsername } from "./username-service.js";
import { verifyFirebaseToken } from "./auth.js";
import {
  getFirebaseUser,
  createVerificationCode,
  markEmailVerified
} from "./firebase.js";
import { sendOTPEmail } from "./mailer.js";
import { OTPStore } from "./store.js";
import { validOTP } from "./otp.js";

export { OTPStore };

const allowedOrigins = new Set([
  "https://wordii-chat.web.app",
  "https://wordii-chat.firebaseapp.com",
  "https://localhost",
  "http://localhost",
  "http://127.0.0.1:8085",
  "capacitor://localhost"
]);

function reply(request, data, status = 200) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type"
  });

  const origin = request.headers.get("Origin");

  if (allowedOrigins.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return new Response(
    status === 204 ? null : JSON.stringify(data),
    { status, headers }
  );
}

export default {

  async scheduled(controller, env, ctx) {
    ctx.waitUntil(
      runTournamentScheduler(env)
        .then(result => {
          console.log("TOURNAMENT_SCHEDULER",result);
        })
        .catch(() => {
          console.error("TOURNAMENT_SCHEDULER_FAILED");
        })
    );
  },

  async fetch(request, env) {




    const path = new URL(request.url).pathname;
    const origin = request.headers.get("Origin");

    if (env.FIREBASE_PROJECT_ID !== "wordii-chat-v2") {
      return reply(request, {
        ok: false,
        error: "Service unavailable"
      }, 503);
    }

    if (origin && !allowedOrigins.has(origin)) {
      return reply(request, {
        ok: false,
        error: "Origin not allowed"
      }, 403);
    }

    if (request.method === "OPTIONS") {
      return reply(request, null, 204);
    }


    if ([
      "/auth/guardian/request",
      "/auth/guardian/status",
      "/auth/guardian/approve",
      "/auth/guardian/revoke"
    ].includes(path)) {
      const result = await handleGuardianRequest(request, env);
      return reply(request, await result.json(), result.status);
    }


    if (path.startsWith("/api/tournament/")) {

      if (env.TOURNAMENT_ENABLED !== "true") {
        return reply(request, {
          ok: false,
          error: "Tournament service temporarily unavailable"
        }, 503);
      }


      let user;

      try {
        user = await verifyFirebaseToken(request, env);
      } catch {
        return reply(request, {
          ok: false,
          error: "Authentication required"
        }, 401);
      }

      if (!user.emailVerified) {
        return reply(request, {
          ok: false,
          error: "Email verification required"
        }, 403);
      }

      if (!env.TOURNAMENT_DB) {
        return reply(request, {
          ok: false,
          error: "Tournament service unavailable"
        }, 503);
      }

      try {

        const extended = await handleExtendedAPI(
          request,
          env.TOURNAMENT_DB,
          user
        );

        if (extended) {
          return reply(
            request,
            await extended.json(),
            extended.status
          );
        }

        const result = await handleTournamentAPI(request, env.TOURNAMENT_DB, user, env.TOURNAMENT_ROOM_KEY);

        return reply(
          request,
          await result.json(),
          result.status
        );

      } catch {
        return reply(request, {
          ok: false,
          error: "Tournament request failed"
        }, 500);
      }
    }

    if (isRecoveryRoute(path)) {

      const result = await handleRecoveryRoute(
        request,env
      );

      const data = await result.json();

      const response = reply(
        request,data,result.status
      );

      response.headers.set(
        "X-Content-Type-Options","nosniff"
      );

      response.headers.set(
        "Referrer-Policy","no-referrer"
      );

      return response;

    }

    if (path === "/auth/profile/complete") {

      const result =
        await handleProfileMigration(request,env);

      const data = await result.json();

      return reply(request,data,result.status);

    }


    if (path === "/messages/action") {

      const result =
        await handleMessageAction(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }

    if (path === "/media/init") {

      const result = await handleMediaInit(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }

    if (path === "/media/upload") {

      const result = await handleMediaUpload(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/account/block") {
      const result = await handleBlockUpdate(request,env);
      return reply(request,result.body,result.status);
    }

    if (path === "/account/blocked") {
      const result = await handleBlockedList(request,env);
      return reply(request,result.body,result.status);
    }

    if (path === "/messages/send") {

      const result = await handleMessageSend(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/messages/list") {

      const result = await handleMessageHistory(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/messages/edit") {

      const result = await handleMessageEdit(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/messages/receipt") {

      const result = await handleMessageReceipt(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/messages/receipts") {

      const result = await handleReceiptRead(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/messages/typing/update") {

      const result = await handleTyping(request,env,"update");

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/messages/typing/read") {

      const result = await handleTyping(request,env,"read");

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/contacts/search") {
      const result = await handleUserSearch(request,env);
      return reply(request,await result.json(),result.status);
    }

    if (path === "/contacts/request") {
      const result = await handleContactRequest(request,env);
      return reply(request,await result.json(),result.status);
    }

    if (path === "/contacts/inbox") {
      const result = await handleContactInbox(request,env);
      return reply(request,result.body,result.status);
    }

    if (path === "/messages/open") {

      const result = await handleDirectChat(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/messages/chats") {

      const result = await handleChatList(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/messages/mark-read") {

      const result = await handleMarkRead(request,env);

      return reply(
        request,
        await result.json(),
        result.status
      );

    }


    if (path === "/admin/status") {
      const result = await handleAdminStatus(
        request,env
      );

      return reply(
        request,
        await result.json(),
        result.status
      );
    }

    if (path === "/auth/account-access") {

      const result =
        await handleAccountAccess(request,env);

      const data = await result.json();

      return reply(request,data,result.status);

    }

    if (path === "/auth/username-login") {

      const result = await handleUsernameLogin(
        request,env
      );

      const data = await result.json();

      return reply(request,data,result.status);

    }



    if (
      path === "/username/check" &&
      request.method === "POST"
    ) {
      if (env.USERNAME_API_ENABLED !== "true") {
        return reply(request, {
          ok: false,
          error: "Username service under testing"
        }, 503);
      }

      let identity;

      try {
        identity = await verifyFirebaseToken(request, env);
      } catch {
        return reply(request, {
          ok: false,
          error: "Unauthorized"
        }, 401);
      }

      if (!env.OTP_TEST_UID ||
          identity.uid !== env.OTP_TEST_UID) {
        return reply(request, {
          ok: false,
          error: "Testing access only"
        }, 403);
      }

      const reader = request.body?.getReader();

      if (!reader) {
        return reply(request,{
          ok:false,
          error:"Missing request"
        },400);
      }

      const decoder = new TextDecoder();
      let raw = "";
      let size = 0;

      while (true) {
        const {done,value} = await reader.read();
        if (done) break;

        size += value.byteLength;

        if (size > 256) {
          await reader.cancel();
          return reply(request,{
            ok:false,
            error:"Request too large"
          },413);
        }

        raw += decoder.decode(value,{stream:true});
      }

      raw += decoder.decode();

      if (raw.length > 256) {
        return reply(request, {
          ok: false,
          error: "Invalid request"
        }, 400);
      }

      try {
        const body = JSON.parse(raw);
        const result = await checkUsername(
          env, body.username
        );

        return reply(request, result);
      } catch {
        return reply(request, {
          ok: false,
          error: "Username check unavailable"
        }, 400);
      }
    }


    if (
      path === "/register/complete" &&
      request.method === "POST"
    ) {
      const controlledProfileTest =
        env.FIREBASE_PROJECT_ID === "wordii-chat-v2" &&
        env.PROFILE_TEST_ENABLED === "true" &&
        Boolean(env.OTP_TEST_UID);

      if (
        env.REGISTRATION_ENABLED !== "true" &&
        !controlledProfileTest
      ) {
        return reply(request, {
          ok: false,
          error: "Registration under testing"
        }, 503);
      }

      let identity;

      try {
        identity = await verifyFirebaseToken(request, env);
      } catch {
        return reply(request, {
          ok: false,
          error: "Unauthorized"
        }, 401);
      }

      if (!env.OTP_TEST_UID ||
          identity.uid !== env.OTP_TEST_UID) {
        return reply(request, {
          ok: false,
          error: "Testing access only"
        }, 403);
      }

      try {
        const user = await getFirebaseUser(
          env, identity.uid
        );

        if (
          !Number.isFinite(identity.authTime) ||
          identity.authTime > Date.now() / 1000 ||
          user.validSince == null ||
          String(user.validSince).trim() === "" ||
          !Number.isFinite(Number(user.validSince)) ||
          identity.authTime < Number(user.validSince) ||
          user.localId !== identity.uid ||
          user.disabled === true ||
          user.deleted === true ||
          user.emailVerified !== true ||
          user.email !== identity.email
        ) {
          return reply(request, {
            ok: false,
            error: "Verified session required"
          }, 403);
        }

        const reader = request.body?.getReader();
        const decoder = new TextDecoder();
        let raw = "";
        let size = 0;

        if (!reader) {
          return reply(request, {
            ok: false,
            error: "Missing request"
          }, 400);
        }

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          size += value.byteLength;

          if (size > 4096) {
            await reader.cancel();
            return reply(request, {
              ok: false,
              error: "Request too large"
            }, 413);
          }

          raw += decoder.decode(value, {
            stream: true
          });
        }

        raw += decoder.decode();

        const body = JSON.parse(raw);

        const result = await activateProfile(
          env, identity.uid, body
        );

        return reply(request, result);

      } catch {
        return reply(request, {
          ok: false,
          error: "Account activation unsuccessful"
        }, 400);
      }
    }

    if (path === "/health" && request.method === "GET") {
      return reply(request, {
        ok: true,
        service: "Wordii Chat V2 Auth",
        version: "2.0.0"
      });
    }

    if (
      request.method !== "POST" ||
      !["/send", "/verify"].includes(path)
    ) {
      return reply(request, {
        ok: false,
        error: "Not found"
      }, 404);
    }

    if (
      env.OTP_ENABLED !== "true" &&
      !env.OTP_TEST_UID
    ) {
      return reply(request, {
        ok: false,
        error: "OTP service is under testing"
      }, 503);
    }

    let identity;

    try {
      identity = await verifyFirebaseToken(request, env);
    } catch {
      return reply(request, {
        ok: false,
        error: "Unauthorized"
      }, 401);
    }

    try {
      if (
        env.OTP_ENABLED !== "true" &&
        identity.uid !== env.OTP_TEST_UID
      ) {
        return reply(request, {
          ok: false,
          error: "OTP service is under testing"
        }, 503);
      }

      const user = await getFirebaseUser(env, identity.uid);

      if (
        !Number.isFinite(identity.authTime) ||
        identity.authTime > Math.floor(Date.now() / 1000) ||
        user.validSince == null ||
          String(user.validSince).trim() === "" ||
          !Number.isFinite(Number(user.validSince)) ||
          identity.authTime < Number(user.validSince)
      ) {
        return reply(request, {
          ok: false,
          error: "Session expired. Please log in again."
        }, 401);
      }

      if (
        user.localId !== identity.uid ||
        user.disabled === true ||
        user.deleted === true ||
        !user.email ||
        user.email !== identity.email
      ) {
        return reply(request, {
          ok: false,
          error: "Account email mismatch"
        }, 403);
      }

      if (user.emailVerified === true) {
        return reply(request, {
          ok: true,
          verified: true
        });
      }

      const id = env.OTP_STORE.idFromName(
        "account:" + identity.uid
      );

      const store = env.OTP_STORE.get(id);

      if (path === "/send") {
        const reservation = await store.reserve(
          identity.uid,
          user.email
        );

        if (!reservation.ok) {
          return reply(request, reservation, 429);
        }

        const globalId = env.OTP_STORE.idFromName(
          "global-email-quota"
        );

        const globalStore = env.OTP_STORE.get(globalId);
        const quota = await globalStore.reserveGlobal();

        if (!quota.ok) {
          return reply(request, {
            ok: false,
            error: "Daily email limit reached"
          }, 429);
        }

        const oobCode = await createVerificationCode(
          env,
          identity.uid,
          user.email,
          request.headers.get("Authorization").slice(7)
        );

        const attached = await store.attachCode(
          identity.uid,
          user.email,
          reservation.nonce,
          oobCode
        );

        if (!attached) {
          return reply(request, {
            ok: false,
            error: "Request expired. Please resend."
          }, 409);
        }

        await sendOTPEmail(
          env,
          user.email,
          reservation.otp
        );

        return reply(request, {
          ok: true,
          expiresIn: 300,
          resendAfter: 30
        });
      }

      const reader = request.body?.getReader();
      const decoder = new TextDecoder();
      let raw = "";
      let size = 0;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          size += value.byteLength;

          if (size > 1024) {
            await reader.cancel();
            return reply(request, {
              ok: false,
              error: "Request too large"
            }, 413);
          }

          raw += decoder.decode(value, { stream: true });
        }

        raw += decoder.decode();
      }

      if (raw.length > 1024) {
        return reply(request, {
          ok: false,
          error: "Invalid request"
        }, 400);
      }

      let body;

      try {
        body = JSON.parse(raw);
      } catch {
        return reply(request, {
          ok: false,
          error: "Invalid request"
        }, 400);
      }

      if (!validOTP(body?.otp)) {
        return reply(request, {
          ok: false,
          error: "Enter a 6-digit code"
        }, 400);
      }

      const result = await store.verify(
        identity.uid,
        user.email,
        body.otp
      );

      if (!result.ok) {
        return reply(request, result, 400);
      }

      try {
        await markEmailVerified(
          env,
          identity.uid,
          user.email,
          result.oobCode
        );
      } catch (error) {
        await store.releaseVerification(
          identity.uid,
          result.nonce
        );
        throw error;
      }

      await store.complete(
        identity.uid,
        result.nonce
      );

      return reply(request, {
        ok: true,
        verified: true
      });

    } catch (error) {
      console.error("OTP_REQUEST_FAILED", {
        path,
        type: error instanceof TypeError ? "TypeError" : "BackendError"
      });
      return reply(request, {
        ok: false,
        error: "Service temporarily unavailable"
      }, 503);
    }
  }
};
