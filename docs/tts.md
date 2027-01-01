# การตั้งค่า Google Cloud Text-to-Speech (`GOOGLE_TTS_API_KEY`)

> **ข้อกำหนดความปลอดภัย:** ห้ามบันทึกค่า API key จริงลงในไฟล์ใด ๆ ในโปรเจกต์ (`docs/`, `temp/`, โค้ดเกม, `CHANGELOG.md`) และห้ามพิมพ์หรือส่งค่าคีย์ผ่าน MCP

## 1. ตำแหน่งเก็บคีย์บนเครื่องนี้
- เก็บไว้ใน **Windows User Environment Variable** ชื่อ **`GOOGLE_TTS_API_KEY`** เท่านั้น
- API ที่เปิดสิทธิ์และจำกัดไว้แล้ว: **`Cloud Text-to-Speech API`** (`texttospeech.googleapis.com`)

## 2. วิธีอ่านคีย์มาใช้งานในสคริปต์ (สำหรับ ChatGPT / Codex / Gemini)
- **PowerShell:** ใช้ `$env:GOOGLE_TTS_API_KEY` (หากโปรเซสเปิดค้างไว้ก่อนตั้งค่า ให้ fallback ไปอ่านจาก User scope):
  ```powershell
  $apiKey = $env:GOOGLE_TTS_API_KEY
  if (-not $apiKey) { $apiKey = [Environment]::GetEnvironmentVariable('GOOGLE_TTS_API_KEY', 'User') }
  ```
- **Node.js:** อ่านจาก `process.env.GOOGLE_TTS_API_KEY` (หากยังไม่โหลดเข้าโปรเซสปัจจุบัน ให้เปิดเทอร์มินัลใหม่หรืออ่านผ่าน PowerShell User env)
- **HTTP Header ที่ใช้เรียก API:**
  - Endpoint: `https://texttospeech.googleapis.com/v1/text:synthesize` (และ `GET https://texttospeech.googleapis.com/v1/voices?languageCode=th-TH`)
  - Header: `X-Goog-Api-Key: <GOOGLE_TTS_API_KEY>` และ `Content-Type: application/json; charset=utf-8`

## 3. เสียงภาษาไทย (`th-TH`) ที่ทดสอบเชื่อมต่อผ่านแล้ว
- **`th-TH-Neural2-C`** (หญิง) — โควตาฟรี 1,000,000 ตัวอักษร/เดือน, แนะนำ `speakingRate: 0.90` สำหรับเด็ก
- **`th-TH-Chirp3-HD-Aoede`** (หญิง) — โควตาฟรี 1,000,000 ตัวอักษร/เดือน, แนะนำ `speakingRate: 0.95`
- **`th-TH-Standard-A`** (หญิง) — โควตาฟรี 4,000,000 ตัวอักษร/เดือน

## 4. สถานะผู้ให้บริการอื่น
- **Azure AI Speech:** ยังไม่ได้ตั้งค่าคีย์/Region ในเครื่องนี้
