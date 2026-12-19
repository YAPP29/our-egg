"use server";

// 08·09·12·13 화면과 콕이 데이터를 읽고 쓰는 유일한 통로.
// Supabase를 붙일 때 이 함수들의 안쪽만 바꾸면 화면은 그대로 쓴다.
import { cookies } from "next/headers";
import { saveSubscription, sendPush } from "./push";
import * as store from "./store";

export async function getVote(day: number) {
  return store.getVote(Number(day));
}

export async function castVote(day: number, targetId: string) {
  return store.castVote(Number(day), String(targetId));
}

export async function getResult(day: number) {
  return store.getResult(Number(day));
}

export async function getRecords() {
  return store.getRecords();
}

export async function getRecord(day: number) {
  return store.getRecord(Number(day));
}

export async function poke(toId: string) {
  const { error, left, from } = await store.addPoke(String(toId));
  if (!error) await sendPush(toId, `${from}님이 콕 찔렀어요, 오늘 질문이 남았어요`);
  return { error, left };
}

export async function getMyPokes() {
  return store.getMyPokes();
}

export async function subscribePush(subscription: unknown) {
  return saveSubscription(subscription);
}

export async function getDemo() {
  return store.getDemo();
}

export async function setDemoDay(to: "next" | "hatch" | "reset") {
  if (to === "next" || to === "hatch" || to === "reset") await store.setDay(to);
}

export async function setDemoMember(id: string) {
  (await cookies()).set("demo_member", String(id), { httpOnly: true, sameSite: "lax" });
}
