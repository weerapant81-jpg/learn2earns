# Learn2earns.net

เว็บไซต์ขายคอร์สติวสอบ IC License และ CFP Module 1-4.2 ออนไลน์

## สถานะ

เฟส 1: หน้าตาเว็บทั้ง 5 หน้าตามดีไซน์ (ยังใช้ข้อมูลตัวอย่าง ยังไม่ต่อระบบจริง)

| หน้า | URL |
| --- | --- |
| หน้าแรก + รวมคอร์ส | `/` |
| รายละเอียดคอร์ส + ชำระเงิน | `/courses/[slug]` |
| ห้องเรียน | `/learn/[slug]` |
| สมัครสมาชิก / เข้าสู่ระบบ | `/login` |
| โปรไฟล์ผู้สอน | `/instructors`, `/instructors/[id]` |

ข้อมูลคอร์ส ราคา และผู้สอนอยู่ที่ `src/lib/data.ts` (ข้อมูลตัวอย่าง จะย้ายไปฐานข้อมูลในเฟสถัดไป)

## Stack

- Next.js (App Router) + Tailwind CSS v4 — สี ฟอนต์ ขนาดตัวอักษร อยู่ใน `src/app/globals.css`
- เฟสถัดไป: Supabase (สมาชิก/ฐานข้อมูล), Omise (PromptPay/บัตร), Bunny Stream (วิดีโอ)

## รันบนเครื่อง

```bash
npm install
npm run dev
```

เปิด http://localhost:3000
