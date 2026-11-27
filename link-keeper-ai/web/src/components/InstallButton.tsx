import { useState } from "react";
import { useInstall } from "../lib/install";

export default function InstallButton() {
  const { installed, canPrompt, install } = useInstall();
  const [help, setHelp] = useState(false);

  if (installed) return null; // التطبيق مثبّت بالفعل

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

  return (
    <div className="install">
      <button className="install-btn" onClick={() => (canPrompt ? install() : setHelp(!help))}>
        📲 ثبّت التطبيق على موبايلك
      </button>
      {help && (
        <p className="muted">
          {isIOS
            ? "على iPhone: اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية»."
            : "من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». الزر المباشر بيشتغل على الموقع المنشور (https) مش على localhost."}
        </p>
      )}
    </div>
  );
}
