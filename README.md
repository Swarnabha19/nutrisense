# NutriSense — Smart Food & Habit Coach

A premium full-stack AI-powered web app designed to help you make smarter food choices and build healthier eating habits.

## Tech Stack
- **Frontend**: Next.js 14, React, Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes (Serverless)
- **Database/Auth**: Firebase (Firestore + Authentication)
- **AI Engine**: Gemini 1.5 Flash
- **Hosting**: Firebase Hosting (GCP)

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd nutrisense
   ```

2. **Add Environment Variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Run Locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## Deployment (Firebase Hosting)

Ensure you have the Firebase CLI installed and are authenticated (`firebase login`).

1. **Set your project ID:** Update `.firebaserc` with your Firebase Project ID.
2. **Deploy:** 
   ```bash
   npm run deploy
   ```
   This will automatically build the Next.js production bundle and deploy it to Firebase Hosting via Cloud Run.
