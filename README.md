# Speak Easy

An AI English tutor for beginners who learn best by speaking one on one, with typing when needed.

**Live site:** https://speak-easy-english.vercel.app/

<img src="app/docs/screenshot.png" alt="Speak Easy start screen" width="320">

## Features
- Speak or type, and hear the tutor reply
- One gentle correction at a time
- Suggested answers and hints in your own language
- Choice of accent and voice
- Lesson summary with mistakes and new words

## Tech
- Next.js and React, deployed on Vercel
- Groq for the tutor's replies and Whisper for speech to text
- Browser speech synthesis for the tutor's voice
- A companion mobile app built with Expo (React Native)

## Run it locally
1. `npm install`
2. Get an API key from [Groq](https://console.groq.com/keys) and create `.env.local`:

       AI_PROVIDER=groq
       GROQ_API_KEY=your-key

3. `npm run dev`, then open http://localhost:3000.