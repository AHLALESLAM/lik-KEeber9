import InstallButton from "../components/InstallButton";

export default function Login({ onSignIn }: { onSignIn: () => void }) {
  return (
    <main className="center">
      <img src="/logo.png" alt="Link Keeper AI" style={{ width: "min(320px, 80vw)" }} />
      <p className="muted">احفظ أي رابط في ثانية، وخلي الذكاء الاصطناعي ينظمه لك.</p>
      <button className="primary" onClick={onSignIn}>تسجيل الدخول بحساب Google</button>
      <InstallButton />
    </main>
  );
}
