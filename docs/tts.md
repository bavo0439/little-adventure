# การตั้งค่า Google Cloud Text-to-Speech (`GOOGLE_TTS_API_KEY`)

> **ข้อกำหนดความปลอดภัย:** ห้ามบันทึกค่า API key จริงลงในไฟล์ใด ๆ ในโปรเจกต์ (`docs/`, `temp/`, โค้ดเกม, `CHANGELOG.md`) และห้ามพิมพ์หรือส่งค่าคีย์ผ่าน MCP

การสร้างเสียงใหม่ทุกชุดตั้งแต่ Phase 4 ใช้ speakingRate 0.90 และพักรวมประมาณ 300 มิลลิวินาทีเมื่อพบช่องว่างเดี่ยว ดู [กติกาจังหวะและการตรวจรับ](tts-production-plan.md) ก่อนสร้างเสียง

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

---

## 5. Candidate Audio Reference (`th-TH-Chirp3-HD-Laomedeia`)

ชุดไฟล์เสียงต้นแบบสำหรับอ้างอิงการ implement จริง เก็บไว้ที่ `docs/design/tts-candidates-laomedeia/` (และสำเนาสำหรับหน้าทดสอบที่ `temp/tts-four-demo/public/audio/candidates-laomedeia/` — เปิดฟังได้จากแท็บ **`Candidate Audio (Laomedeia)`** ที่ `http://127.0.0.1:8094/`)

- **เสียงที่ใช้:** `th-TH-Chirp3-HD-Laomedeia` (`speakingRate: 0.95`, `LINEAR16` WAV 24kHz Mono, ตัดความเงียบเดิมก่อนแล้วฝังช่วงเงียบแม่นยำตามสเปก)
- **Manifest อ้างอิง:** `docs/design/tts-candidates-laomedeia/manifest.json`
- **ข้อควรปฏิบัติเมื่อสังเคราะห์ด้วย Chirp 3: HD:** แปลงตัวเลขอารบิกเป็นคำอ่านภาษาไทยทุกครั้งก่อนส่ง API เพื่อป้องกันการอ่านเพี้ยน/hallucination

### 5.1 หมวด Choice (`docs/design/tts-candidates-laomedeia/choices/` — 4 ไฟล์)

| ตัวเลือก | ข้อความที่ส่ง TTS | ไฟล์ | เว้นก่อนเริ่ม | เว้นหลังจบ |
|---|---|---|---:|---:|
| ก | `กอ` | `choices/choice-a.wav` | **400 ms** | **500 ms** |
| ข | `ขอ` | `choices/choice-b.wav` | 0 ms | **500 ms** |
| ค | `คอ` | `choices/choice-c.wav` | 0 ms | **500 ms** |
| ง | `งอ` | `choices/choice-d.wav` | 0 ms | **500 ms** |

### 5.2 หมวดตัวเลข 1–20 (`docs/design/tts-candidates-laomedeia/numbers/` — 20 ไฟล์)

ทุกไฟล์ส่งเป็นคำอ่านภาษาไทย (`หนึ่ง`–`ยี่สิบ`) และฝัง **ช่วงเว้นหลังจบ 400 ms** (`padStartMs: 0`, `padEndMs: 400`):

- `numbers/num-01.wav` (`หนึ่ง`) .. `numbers/num-10.wav` (`สิบ`)
- `numbers/num-11.wav` (`สิบเอ็ด`) .. `numbers/num-20.wav` (`ยี่สิบ`)
- หมายเหตุไฟล์ที่คัดเลือก/ปรับเฉพาะตัว: `num-05.wav` ใช้ต้นฉบับ Laomedeia รอบแรก (`CL-1032.mp3` แปลง WAV 24kHz +400ms), `num-09.wav` ตัดคำ `"เก้า"` จากบริบท `"เลข... เก้า"` เพื่อให้วรรณยุกต์ตรงคำว่าเก้า (+400ms), และ `num-10.wav` ใช้ต้นฉบับ `"สิบ"` รอบแก้ก่อนหน้า (`CL-NUM-10-TIGHT.wav` +400ms)
- ดูระยะเวลาจริง (`speechMs` / `totalMs`), ขนาดไฟล์ และ `sha256Short` รายไฟล์ใน `docs/design/tts-candidates-laomedeia/manifest.json`

---

## 6. Candidate Audio Reference (`th-TH-Chirp3-HD-Kore` — ประโยคฉลองชัยชนะ)

ชุดไฟล์เสียงประโยคฉลองชัยชนะที่สร้างเสร็จแล้วและเก็บไว้เป็น reference ที่ `docs/design/tts-candidates-kore/` (สำเนาสำหรับหน้าทดสอบที่ `temp/tts-four-demo/public/audio/candidates-kore/` — เปิดฟังได้จากแท็บ **`Candidate Audio (Laomedeia)`** ที่ `http://127.0.0.1:8094/`)

- **เสียงที่ใช้:** `th-TH-Chirp3-HD-Kore` (`speakingRate: 0.95`, `LINEAR16` WAV 24kHz Mono)
- **Manifest อ้างอิง:** `docs/design/tts-candidates-kore/manifest.json`

| รหัส | สถานะ | ข้อความบนหน้าจอ (UI) | ข้อความที่ส่ง TTS (Kore) | ไฟล์ | ความยาว | จุดใช้งานในเกม |
|---|---|---|---|---|---:|---|
| `win-dragon` | **สร้างแล้ว** | `เย้ ชนะแล้ว! กัปตันน้อยปราบมังกรได้แล้ว` | `เย้, ชนะแล้ว! กัปตันน้อยปราบมังกรได้แล้ว` | `victory/win-dragon.wav` | 4,270 ms | `outputs/paper-craft/battle/fire-fight.js` |
| `win-fishing` | **สร้างแล้ว** | `เย้, ตกปลาได้แล้วกัปตัน` | `เย้, ตกปลาได้แล้วกัปตัน` | `victory/win-fishing.wav` | 3,236 ms | `outputs/paper-craft/gameplay/fishing-game.js` |
