import { useState } from "react";
import { FirebaseError } from "firebase/app";
import InstallButton from "../components/InstallButton";

function getSignInErrorMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return "تعذر تسجيل الدخول. تحقق من اتصال الإنترنت وحاول مجددًا.";
  }

  switch (error.code) {
    case "auth/unauthorized-domain":
      return "نطاق الموقع غير مسموح في Firebase Authentication. أضف link-keeper-ag.web.app إلى Authorized domains.";
    case "auth/operation-not-allowed":
      return "تسجيل الدخول باستخدام Google غير مفعّل في إعدادات Firebase Authentication.";
    case "auth/popup-blocked":
      return "المتصفح منع نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة ثم حاول مجددًا.";
    case "auth/popup-closed-by-user":
      return "أُغلقت نافذة تسجيل الدخول قبل اكتمال العملية. حاول مرة أخرى.";
    default:
      return `تعذر تسجيل الدخول (${error.code}). حاول مجددًا.`;
  }
}

export default function Login({ onSignIn }: { onSignIn: () => Promise<unknown> }) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleSignIn = async () => {
    setErrorMessage(null);
    setIsSigningIn(true);

    try {
      await onSignIn();
    } catch (error) {
      console.error("Google sign-in failed", error instanceof FirebaseError ? error.code : error);
      setErrorMessage(getSignInErrorMessage(error));
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <main className="center">
      <img src="/logo.png" alt="Link Keeper AI" style={{ width: "min(320px, 80vw)" }} />
      <p className="muted">احفظ أي رابط في ثانية، وخلي الذكاء الاصطناعي ينظمه لك.</p>
      <button className="primary" onClick={handleSignIn} disabled={isSigningIn}>
        {isSigningIn ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول بحساب Google"}
      </button>
      {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
      <InstallButton />
    </main>
  );
}
