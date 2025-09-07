# JanitorAI ⇆ GitHub Models (DeepSeek) Proxy

این پروکسی درخواست‌های OpenAI-style (`/v1/chat/completions`) را می‌گیرد و به GitHub Models
(مثل DeepSeek) تبدیل می‌کند تا بتوانی در **JanitorAI** از GitHub Models استفاده کنی.

## 1) پیش‌نیازها
- **Node.js 18 یا بالاتر** (روی ویندوز از سایت nodejs.org نصب کن).
- یک **GitHub Personal Access Token (PAT)** که دسترسی به GitHub Models دارد.
  - بعداً توی فایل `.env` واردش می‌کنی.

## 2) راه‌اندازی سریع (Local)
1. فایل زیپ را دانلود و از حالت فشرده خارج کن.
2. ترمینال/Command Prompt را در پوشه پروژه باز کن.
3. نصب پکیج‌ها:
   ```bash
   npm install
   ```
4. فایل `.env.example` را به `.env` کپی کن و مقدار `GITHUB_TOKEN` را با توکن خودت عوض کن:
   ```env
   GITHUB_TOKEN=ghp_xxx_your_token_here
   GITHUB_MODEL=deepseek/DeepSeek-V3-0324
   GITHUB_MODELS_ENDPOINT=https://models.github.ai/inference
   PORT=3000
   ```
5. اجرا:
   ```bash
   npm start
   ```
6. تست:
   ```bash
   curl http://localhost:3000/v1/models
   ```
   و یکی هم برای چت:
   ```bash
   curl -X POST http://localhost:3000/v1/chat/completions ^
     -H "Content-Type: application/json" ^
     -d "{\"messages\":[{\"role\":\"user\",\"content\":\"سلام!\"}] }"
   ```
   (روی PowerShell از `^` استفاده کن؛ روی Bash از \ استفاده کن.)

## 3) تنظیم JanitorAI
- **API Base URL**: `http://localhost:3000/v1`
- **API Key**: هر رشته‌ای (مثلاً `sk-test`) – پروکسی بررسی نمی‌کند.
- **Model**: `deepseek/DeepSeek-V3-0324` (یا خالی بگذار تا مقدار پیش‌فرض استفاده شود)

> نکته: اگر JanitorAI گزینه *streaming* دارد، این پروکسی از استریم نیز پشتیبانی می‌کند.

## 4) دیپلوی روی اینترنت (اختیاری)
می‌خواهی همیشه آنلاین باشد؟ می‌توانی روی سرویس‌هایی مثل **Render** یا **Railway** دیپلوی کنی.
- یک سرویس Node ایجاد کن، سورس را آپلود کن.
- متغیرهای محیطی را ست کن: `GITHUB_TOKEN`, `GITHUB_MODEL`, `PORT`.
- URL نهایی‌ات می‌شود چیزی مثل: `https://your-app.onrender.com/v1`

## 5) خطاهای رایج
- **401/403 از سمت upstream**: `GITHUB_TOKEN` اشتباه یا دسترسی ندارد.
- **404 یا 400**: `GITHUB_MODELS_ENDPOINT` یا نام مدل نادرست.
- **ECONNREFUSED**: سرور پروکسی اجرا نیست یا فایروال مانع شده.
- **JanitorAI مدل را نمی‌شناسد**: مقدار Model را همان چیزی بگذار که در `.env` تنظیم کرده‌ای.

موفق باشی! ✨
