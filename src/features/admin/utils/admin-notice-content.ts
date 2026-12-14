/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/utils/admin-notice-content.ts
 * 역할: 공지 내용 "보통 글자 ↔ HTML" 바꾸기 (#117)
 * ─────────────────────────────────────────────────────────────
 *
 * [왜 필요한가]
 * - 관리자 공지 입력 칸은 보통 글자(textarea)입니다.
 * - community 게시글 API는 본문을 HTML로 받고, 허용한 서식 태그만 남겨 저장합니다.
 * - 사용자 사이트 커뮤니티 공지사항은 그 HTML을 그대로 그립니다.
 *
 * [규칙]
 * - 보낼 때: 빈 줄로 나뉜 덩어리 = <p> 하나, 덩어리 안 줄바꿈 = <br>. & < > " ' 는 글자로 바꿔 태그가 되지 않게 합니다.
 * - 받을 때: </p><p> → 빈 줄, <br> → 줄바꿈, 나머지 태그는 지우고 글자 표기(&amp; 등)를 되돌립니다.
 * - 다른 화면에서 굵게·목록 같은 서식을 넣은 글은 관리자 화면에서 수정하면 서식이 빠집니다.
 * - 사진: 글 아래에 <p><img src="CDN 주소"></p> 로 붙입니다. 받을 때는 img 를 글자에서 빼고 사진 목록으로 따로 꺼냅니다.
 *   (community 는 src 가 CDN 의 media/{mediaUuid}.jpg|png|webp 일 때만 img 를 남김)
 * ─────────────────────────────────────────────────────────────
 */

const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

const decodeEntities = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const point =
        code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return Number.isInteger(point) && point > 0 && point <= 0x10ffff
        ? String.fromCodePoint(point)
        : whole;
    }
    return entities[code.toLowerCase()] ?? whole;
  });

/** 본문에 넣는 사진 한 장 */
export type NoticeContentImage = { mediaUuid: string; mediaUrl: string };

const MEDIA_URL_PATTERN =
  /^https?:\/\/[^\s"'<>]+\/media\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.(?:jpg|png|webp)$/i;

/** CDN 사진 주소에서 mediaUuid 를 꺼냄. 모양이 다르면 null */
export function mediaUuidFromUrl(url: string): string | null {
  return MEDIA_URL_PATTERN.exec(url)?.[1]?.toLowerCase() ?? null;
}

/** 입력 칸 글자 (+ 사진) → community 본문 HTML */
export function noticeTextToHtml(text: string, images: NoticeContentImage[] = []): string {
  const imageHtml = images
    .filter((image) => mediaUuidFromUrl(image.mediaUrl) === image.mediaUuid.toLowerCase())
    .map((image) => `<p><img src="${escapeHtml(image.mediaUrl)}" alt=""></p>`)
    .join("");
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block !== "")
    .map((block) => `<p>${block.split("\n").map(escapeHtml).join("<br>")}</p>`)
    .join("")
    .concat(imageHtml);
}

/** community 본문 HTML → 사진 목록 (본문 순서, 중복 없이) */
export function noticeHtmlToImages(html: string): NoticeContentImage[] {
  const images = new Map<string, NoticeContentImage>();
  for (const match of html.matchAll(/<img\b[^>]*\bsrc\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
    const mediaUrl = decodeEntities(match[2] ?? match[3] ?? "");
    const mediaUuid = mediaUuidFromUrl(mediaUrl);
    if (mediaUuid && !images.has(mediaUuid)) images.set(mediaUuid, { mediaUuid, mediaUrl });
  }
  return [...images.values()];
}

/** community 본문 HTML → 입력 칸 글자 */
export function noticeHtmlToText(html: string): string {
  const text = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>\s*/gi, "\n\n")
    .replace(/<[^>]*>/g, "");
  return decodeEntities(text)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
