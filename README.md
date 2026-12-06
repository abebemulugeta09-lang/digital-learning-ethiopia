# Digital Learning Ethiopia

A multilingual digital learning platform built with React, Vite, Firebase Authentication, and Cloud Firestore. The application is deployed through Vercel.

## Languages
- Amharic
- English
- Afaan Oromo

## Technology
- React 18 and Vite
- Firebase Authentication for account sign-in
- Cloud Firestore for user profiles, courses, lessons, learning progress, exam results, and certificates
- Cloudflare Worker for secure exam delivery, server-side grading, course locks, certificate issuance, and certificate verification
- Vercel for web hosting and preview deployments

## Run locally
Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

The Firebase web configuration is in `src/firebase.js`. The secure exam API endpoint is configured in `src/examApi.js`.

## Secure examination flow
Students retrieve exam questions through the authenticated Exam API. The API removes answer keys from question responses and grades submitted answers on the server. Passing a course at its configured threshold can create a result and issue a certificate. Firestore rules in `firestore.rules` restrict direct access to exam question documents to administrators and prevent clients from writing official results or certificates.

The Worker is maintained separately in [digital-learning-ethiopia-exam-api](https://github.com/abebemulugeta09-lang/digital-learning-ethiopia-exam-api). Its deployment and required Firebase service-account configuration must be maintained independently of this Vercel application.

## Course status
- The existing `የአመራር ጥበብ` course and its existing question bank are to be preserved.
- The E-Governance Foundations course contains 10 learning modules in Amharic, English, and Afaan Oromo, with saved learner progress.
- The E-Governance exam now retrieves questions from the authenticated secure Exam API and submits answers for server-side grading; answer keys are not included in the frontend.
- The E-Governance course document is created with `certificateEnabled: false`. Exam results can be recorded, but certificates are not issued unless an administrator explicitly enables certification for that course. Existing courses retain their current certificate behavior.
- Do not treat a Vercel preview deployment as production approval. Student/admin account tests, Firestore rules deployment, secure exam integration, and certificate verification checks must be completed before production release.

## Deployment notes
The Vercel project is connected to this GitHub repository. Pull-request branches can receive preview deployments; merging to the configured production branch may trigger a production deployment. Review the preview and verify the required Firebase/Worker configuration before approving a production release.

Firestore rules are maintained in `firestore.rules`. Deploy and verify those rules in the Firebase project before relying on the client application for real learner data.

## Data protection
Do not delete, overwrite, or migrate existing learner, course, result, or certificate records as part of feature work unless an explicit migration plan and backup have been approved. Keep service-account credentials and other private secrets out of the frontend repository.
