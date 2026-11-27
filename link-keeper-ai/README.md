# Link Keeper AI

## الإعداد (مرة واحدة)
1. أنشئ مشروع Firebase وفعّل: Authentication (Google)، Firestore، Hosting، وخطة Blaze.
2. عدّل `.firebaserc` بالـ project ID.
3. `cp web/.env.example web/.env.local` واملأ القيم.
4. `npm i -g firebase-tools && firebase login`
5. مفتاح Gemini من Google AI Studio:
   `firebase functions:secrets:set GEMINI_API_KEY`
6. `npm --prefix functions install && npm --prefix web install`

## النشر
```
npm --prefix web run build
firebase deploy
```
(أول نشر للـ vector index بياخد دقائق. لو البحث رجّع خطأ index، افتح الرابط اللي بيظهر في اللوج.)

## الاختبار على أندرويد
افتح الموقع في Chrome > Install app، بعدها هيظهر "Link Keeper" في قائمة Share.
