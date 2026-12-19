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
   - SQL Editor > วางไฟล์ `supabase/setup.sql` ทั้งไฟล์ > Run (รันซ้ำได้ ไม่เสียหาย)
   - Authentication > URL Configuration: Site URL = `https://learn2earns.net`, เพิ่ม Redirect URL `https://learn2earns.net/auth/callback`
   - ถ้าเชื่อม Supabase ผ่าน Vercel integration ค่า env (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) จะถูกใส่ให้อัตโนมัติ เว็บรองรับชื่อเหล่านี้แล้ว
   - เปิดเข้าสู่ระบบด้วย Google / Apple: ดูหัวข้อ "ตั้งค่า Google และ Apple" ด้านล่าง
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

## ตั้งผู้ดูแลระบบ (Admin)

1. รัน `supabase/setup.sql` ใน SQL Editor (รันซ้ำได้)
2. สมัครสมาชิกบนเว็บด้วยอีเมลที่จะใช้เป็นผู้ดูแล แล้วรันใน SQL Editor (เปลี่ยนอีเมลเป็นของจริง):
   ```sql
   update public.profiles set is_admin = true
   where id = (select id from auth.users where email = 'อีเมลผู้ดูแล@example.com');
   ```
   ถอนสิทธิ์: เปลี่ยน `true` เป็น `false`
3. เข้า `https://learn2earns.net/admin` (หรือปุ่ม "หลังบ้าน" บนเมนู) ครั้งแรกกด "นำหลักสูตรและติวเตอร์ที่แสดงอยู่ตอนนี้เข้าฐานข้อมูล"
4. อัปโหลดคลิปจากหน้าแก้ไขหลักสูตร: ใส่ `BUNNY_API_KEY` ใน Vercel (Bunny > Stream > library > API > API Key) แล้ว Redeploy
   - ปุ่ม "เลือกจาก Bunny" แสดงคลิปที่มีอยู่แล้วในคลัง ถ้าใส่ `BUNNY_CDN_HOSTNAME` (Bunny > Stream > library > API > CDN Hostname เช่น `vz-xxxx.b-cdn.net`) ระบบจะเติมลิงก์ thumbnail ให้อัตโนมัติ ไม่ใส่ก็วางลิงก์ thumbnail เองได้

หลักสูตรและติวเตอร์เก็บในตาราง `courses` และ `instructors` รูปเก็บใน Storage bucket `media`

## ตั้งค่า Google และ Apple

ลิงก์ Callback URL ที่ต้องใช้ทั้งสองเจ้า คัดลอกได้จาก Supabase > Authentication > Sign In / Providers > Google (หรือ Apple)
รูปแบบคือ `https://<project-ref>.supabase.co/auth/v1/callback`

**Google**
1. Google Cloud Console > สร้างโปรเจกต์ > APIs & Services > OAuth consent screen: ตั้งชื่อแอป Learn2earns, อีเมลติดต่อ, Authorized domain `learn2earns.net` แล้วกด Publish
2. Credentials > Create credentials > OAuth client ID > Web application
   - Authorized JavaScript origins: `https://learn2earns.net`
   - Authorized redirect URIs: Callback URL ของ Supabase ข้างบน
3. นำ Client ID และ Client secret ไปวางใน Supabase > Sign In / Providers > Google > Enable > Save

**Apple** (ต้องมี Apple Developer Program ปีละ 99 USD)
1. developer.apple.com > Certificates, IDs & Profiles > Identifiers > สร้าง App ID และติ๊ก Sign in with Apple
2. Identifiers > สร้าง Services ID (เช่น `net.learn2earns.web`) > ติ๊ก Sign in with Apple > Configure
   - Domains: `<project-ref>.supabase.co`
   - Return URLs: Callback URL ของ Supabase
3. Keys > สร้าง Key ที่ติ๊ก Sign in with Apple > ดาวน์โหลดไฟล์ .p8 และจด Key ID กับ Team ID
4. Supabase > Sign In / Providers > Apple > Enable: Client IDs = Services ID, Secret Key = สร้างจากไฟล์ .p8 ด้วยเครื่องมือในหน้าเอกสาร Supabase (Login with Apple)
5. Secret ของ Apple หมดอายุทุก 6 เดือน ต้องสร้างใหม่และวางแทนก่อนหมดอายุ

ผู้ที่สมัครด้วย Google/Apple ครั้งแรก เว็บจะพาไปหน้า `/account/profile` เพื่อกรอกชื่อ-นามสกุลและเบอร์โทร

## Stack

- Next.js (App Router) + Tailwind CSS v4 — สี ฟอนต์ ขนาดตัวอักษร อยู่ใน `src/app/globals.css`
- Supabase (สมาชิก/ฐานข้อมูล), Stripe Checkout (PromptPay/บัตร), Bunny Stream (วิดีโอ)

## รันบนเครื่อง

```bash
npm install
npm run dev
```

เปิด http://localhost:3000
