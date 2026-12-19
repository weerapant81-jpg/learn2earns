// Shared by the admin form (client) and the home page (server): no server-only imports here.

export const defaultIntroTitle = "สิ่งที่คุณจะได้รับจากหลักสูตรนี้";
export const defaultIntroBenefits = [
  "วิดีโอติวเข้มครบทุกหัวข้อ IC Plain (P1)",
  "ชีทสรุปเนื้อหาและสูตร PDF ดาวน์โหลดได้",
  "ข้อสอบเสมือนจริงกว่า 1,000 ข้อ",
  "เทคนิคตัดช้อยส์และวิธีทำโจทย์คำนวณ",
  "เรียนซ้ำกี่ครั้งก็ได้ ภายใน 90 วัน",
  "เรียนได้ทั้งคอมพิวเตอร์ iPad และมือถือ",
];

export type IntroVideo = { kind: "youtube"; id: string } | { kind: "bunny"; id: string } | null;

const BUNNY_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Reads the admin's intro video field: a Bunny video ID (GUID) or a YouTube watch/short/embed link. */
export function parseIntroVideo(value: string): IntroVideo {
  const v = value.trim();
  if (!v) return null;
  if (BUNNY_ID.test(v)) return { kind: "bunny", id: v.toLowerCase() };
  try {
    const url = new URL(v);
    const host = url.hostname.replace(/^(www|m)\./, "");
    let id = "";
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      id = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ?? "";
    }
    if (/^[A-Za-z0-9_-]{6,20}$/.test(id)) return { kind: "youtube", id };
  } catch {}
  return null;
}
