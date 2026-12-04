/** 권한 확인에 실패한 관리자 페이지 요청에 표시하는 서버 화면입니다. */
import type { Metadata } from "next";
import { AdminAccessDenied } from "@/features/admin/components/organisms/AdminAccessDenied";

export const metadata: Metadata = {
  title: "접근 권한 없음",
  robots: { index: false, follow: false },
};

export default function AdminAccessDeniedPage() {
  return <AdminAccessDenied />;
}
