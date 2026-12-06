# Insta Clone

A full-stack Instagram-style web app.

**Live demo:** https://insta-clone-seven-orpin.vercel.app

## Features
- Sign up and log in (passwords hashed with bcrypt)
- Create posts with image upload and captions
- Like and comment on posts
- Follow users, profile pages, user search

## Tech stack
Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL, NextAuth, Vercel Blob, Git/GitHub, Vercel

## Run locally
1. Clone the repo and run `npm install`
2. Create a `.env` file with `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` and `BLOB_READ_WRITE_TOKEN`
3. Run `npx prisma migrate dev`
4. Run `npm run dev`