# 📄 Resume Reader

A web-based application that allows users to upload their resume (PDF format) and interact with it through AI-powered chat. The app uses **Gemini 2.0 Flash Experimental** model for answering questions and extracting information from resumes.

Deployed on **Vercel** → [Resume Reader Live Demo](https://resume-reader-seven.vercel.app/)

---

## 🛠️ Tech Stack

- **Frontend**: Next.js, React, TypeScript, Material UI
- **Backend**: Node.js (API Routes in Next.js)
- **AI Model**: [Gemini 2.0 Flash Experimental](https://ai.google.dev/) via Google Generative AI API
- **Email Service**: Nodemailer with Gmail SMTP
- **Deployment**: Vercel

---

## ⚙️ Environment Variables

To run the project locally, create a `.env.local` file in the root directory and add the following variables:

```env
GOOGLE_API_KEY=your-google-api-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

```

## 🎯 Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.