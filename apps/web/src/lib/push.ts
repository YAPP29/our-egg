import "server-only";
import { sendNotification, WebPushError, type PushSubscription } from "web-push";
import { addSubscription, getSubscriptions, removeSubscription } from "./store";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;

// 구독 주소로 서버가 요청을 보내므로, 실제 푸시 서비스 주소만 받는다.
const PUSH_HOSTS = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "push.apple.com",
  "notify.windows.com",
];

function parseSubscription(input: unknown): PushSubscription | null {
  const s = input as Partial<PushSubscription> | null;
  if (typeof s?.endpoint !== "string" || !URL.canParse(s.endpoint)) return null;
  const { protocol, hostname } = new URL(s.endpoint);
  if (protocol !== "https:" || !PUSH_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`)))
    return null;
  if (typeof s.keys?.p256dh !== "string" || typeof s.keys.auth !== "string") return null;
  return { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } };
}

export async function saveSubscription(input: unknown): Promise<boolean> {
  const subscription = parseSubscription(input);
  if (subscription) await addSubscription(subscription);
  return !!subscription;
}

/** 푸시가 안 가도 홈 배지가 대신하므로 실패를 던지지 않는다. */
export async function sendPush(memberId: string, body: string): Promise<boolean> {
  if (!publicKey || !privateKey) return false;
  const payload = JSON.stringify({ title: "우리들의 알", body, url: "/" });
  const sent = await Promise.all(
    (await getSubscriptions(memberId)).map(async (subscription) => {
      try {
        await sendNotification(subscription, payload, {
          vapidDetails: { subject: "https://github.com/YAPP29/our-egg", publicKey, privateKey },
          TTL: 60 * 60 * 12,
          timeout: 5000,
        });
        return true;
      } catch (error) {
        if (error instanceof WebPushError && [404, 410].includes(error.statusCode))
          await removeSubscription(subscription.endpoint);
        else console.error("푸시 전송 실패", error);
        return false;
      }
    }),
  );
  return sent.includes(true);
}
