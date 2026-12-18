# Learn2earns.net

เว็บไซต์ขายคอร์สติวสอบ IC License และ CFP Module 1-4.2 ออนไลน์

## สถานะ

- เฟส 1: หน้าตาเว็บทั้ง 5 หน้าตามดีไซน์
- เฟส 2: ระบบสมาชิก (Supabase), ชำระเงิน PromptPay/บัตร (Stripe), เปิดสิทธิ์เรียนอัตโนมัติ, วิดีโอ Bunny แบบลิงก์มีอายุ

ถ้ายังไม่ใส่ key เว็บจะทำงานใน "โหมดตัวอย่าง" (ไม่ตัดเงินจริง ห้องเรียนเปิดดูได้)

| หน้า | URL |
| --- | --- |
| หน้าแรก + รวมคอร์ส | `/` |
| รายละเอียดคอร์ส + ชำระเงิน | `/courses/[slug]` |
| ห้องเรียน | `/learn/[slug]` |
| สมัครสมาชิก / เข้าสู่ระบบ | `/login` |
| คอร์สของฉัน | `/account` |
| โปรไฟล์ผู้สอน | `/instructors`, `/instructors/[id]` |

ข้อมูลคอร์ส ราคา และผู้สอนอยู่ที่ `src/lib/data.ts` (ข้อมูลตัวอย่าง จะย้ายไปฐานข้อมูลในเฟสถัดไป)

## ตั้งค่าระบบจริง (ทำครั้งเดียว)

1. **Supabase**
   - SQL Editor > วางไฟล์ `supabase/migrations/0001_init.sql` > Run แล้วตามด้วย `0002_refunds.sql` > Run
   - Authentication > URL Configuration: Site URL = โดเมนเว็บ, เพิ่ม Redirect URL `https://<โดเมน>/auth/callback`
   - Project Settings > API: คัดลอก Project URL, publishable (anon) key, secret (service_role) key
2. **Stripe**
   - Settings > Payment methods: เปิด PromptPay และ Cards
   - Developers > Webhooks > Add endpoint: `https://learn2earns.net/api/stripe/webhook`
     เลือก events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`
   - คืนเงินเต็มจำนวนใน Stripe แล้วระบบจะปิดสิทธิ์เรียนให้อัตโนมัติ (คืนบางส่วน สิทธิ์ยังอยู่)
   - ทดสอบใน Test mode ก่อนเสมอ แล้วค่อยสลับเป็น Live key
   - คัดลอก Secret key และ Signing secret ของ webhook
3. **Bunny Stream**
   - เปิด Token authentication ในหน้า Security ของ Video Library
   - คัดลอก Library ID และ Token authentication key
   - ใส่ Video ID ของแต่ละบทใน `src/lib/data.ts` (ช่อง `videoId`)
4. **Vercel**: Import repo นี้ แล้วใส่ค่าทั้งหมดตาม `.env.example` ใน Settings > Environment Variables (`NEXT_PUBLIC_SITE_URL=https://learn2earns.net`) แล้ว Deploy

ห้ามส่ง key ทางแชทหรือ commit ลง repo

## Stack

- Next.js (App Router) + Tailwind CSS v4 — สี ฟอนต์ ขนาดตัวอักษร อยู่ใน `src/app/globals.css`
- Supabase (สมาชิก/ฐานข้อมูล), Stripe Checkout (PromptPay/บัตร), Bunny Stream (วิดีโอ)

## รันบนเครื่อง

```bash
npm install
npm run dev
```

เปิด http://localhost:3000
