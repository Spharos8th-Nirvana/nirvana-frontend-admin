/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-bookings.ts
 * 화면: 관리자 예약 관리 (/bookings) 의 "전체 예약" 표에 보여 줄 "임시" 예약 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API(백엔드 서버)가 아직 없어서, 화면을 먼저 만들기 위해 쓰는 가짜 예약 10건입니다. (붕어빵)
 * - 모양은 types/admin-booking.ts 의 AdminBooking 틀을 그대로 따릅니다.
 * - 예약자 이름은 지어낸 이름입니다. 사찰·프로그램 이름은 #37·#40 임시 데이터와 같은 이름을 써서 화면끼리 이어지게 했습니다.
 *
 * [어떻게 섞었나]
 * - 예약 상태 5가지가 모두 나오도록: 결제 대기 2 · 예약 확정 3 · 이용 완료 2 · 취소 2 · 노쇼 1
 * - 순서: 예약 번호 큰 것(최근)부터
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/bookings/page.tsx)가 이 adminBookings 배열을 가져와 표에 넘겨줍니다.
 * 2) 표가 한 건씩 줄로 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBooking 타입 (types/admin-booking.ts)
 * - 이 데이터를 쓰는 곳: 예약 관리 페이지 → 전체 예약 표
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// AdminBooking 모양만 가져옵니다 (import type)
import type { AdminBooking } from "@/features/admin/types/admin-booking";

// adminBookings: 예약 여러 건을 담은 배열. 값이 틀과 다르면 TypeScript가 알려 줍니다.
export const adminBookings: AdminBooking[] = [
  // ① 결제 대기 — 방금 신청해 결제를 기다리는 예약
  {
    // 예약 구분 값 (DDL uuid 자리, 임시)
    id: "booking-010",
    // 예약 번호 (Figma "R-0000" 모양) → 표 "예약 번호" 칸
    bookingNumber: "R-0010",
    // 사찰명 → 표 "사찰" 칸
    templeName: "예시사찰 넷",
    // 예약자 이름 (지어낸 이름) → 표 "사용자" 칸
    contactName: "김하늘",
    // 프로그램명 스냅샷 → 표 "프로그램" 칸
    programTitle: "새벽 숲, 나를 깨우는 시간",
    // 체험일 → 표 "체험일" 칸
    experienceDate: "2026.12.12",
    // 결제 대기 → 테두리 배지
    status: "PENDING_PAYMENT",
  },
  // ② 예약 확정
  {
    id: "booking-009",
    bookingNumber: "R-0009",
    templeName: "예시사찰 다섯",
    contactName: "이바다",
    programTitle: "스님과 함께 빚는 사찰의 맛",
    experienceDate: "2026.12.06",
    // 예약 확정 → 테두리 배지
    status: "CONFIRMED",
  },
  // ③ 이용 완료
  {
    id: "booking-008",
    bookingNumber: "R-0008",
    templeName: "예시사찰 고요",
    contactName: "박구름",
    programTitle: "산사에서 보내는 주말",
    experienceDate: "2026.11.22",
    // 이용 완료 → 테두리 배지
    status: "COMPLETED",
  },
  // ④ 취소
  {
    id: "booking-007",
    bookingNumber: "R-0007",
    templeName: "예시사찰 구름",
    contactName: "최산사",
    programTitle: "숲길 걷기와 쉼",
    experienceDate: "2026.12.10",
    // 취소 → 진한 배지
    status: "CANCELED",
  },
  // ⑤ 노쇼
  {
    id: "booking-006",
    bookingNumber: "R-0006",
    templeName: "예시사찰 넷",
    contactName: "정새벽",
    programTitle: "새벽 숲, 나를 깨우는 시간",
    experienceDate: "2026.11.21",
    // 노쇼 → 진한 배지
    status: "NOSHOW",
  },
  // ⑥ 결제 대기
  {
    id: "booking-005",
    bookingNumber: "R-0005",
    templeName: "예시사찰 물소리",
    contactName: "한노을",
    programTitle: "연등 만들기 한나절",
    experienceDate: "2026.12.07",
    status: "PENDING_PAYMENT",
  },
  // ⑦ 예약 확정
  {
    id: "booking-004",
    bookingNumber: "R-0004",
    templeName: "예시사찰 고요",
    contactName: "윤고요",
    programTitle: "산사에서 보내는 주말",
    experienceDate: "2026.12.05",
    status: "CONFIRMED",
  },
  // ⑧ 예약 확정
  {
    id: "booking-003",
    bookingNumber: "R-0003",
    templeName: "예시사찰 구름",
    contactName: "서달빛",
    programTitle: "숲길 걷기와 쉼",
    experienceDate: "2026.12.10",
    status: "CONFIRMED",
  },
  // ⑨ 이용 완료
  {
    id: "booking-002",
    bookingNumber: "R-0002",
    templeName: "예시사찰 다섯",
    contactName: "강은결",
    programTitle: "스님과 함께 빚는 사찰의 맛",
    experienceDate: "2026.11.15",
    status: "COMPLETED",
  },
  // ⑩ 취소 (결제 기한이 지나 자동 취소된 경우를 가정)
  {
    id: "booking-001",
    bookingNumber: "R-0001",
    templeName: "예시사찰 달빛",
    contactName: "문하람",
    programTitle: "아무것도 하지 않는 하루",
    experienceDate: "2026.11.30",
    status: "CANCELED",
  },
];
