"use client";

import { useEffect } from "react";
import { signIn } from "next-auth/react";

declare global {
  interface Window {
    google?: any;
  }
}

export default function GoogleOneTap() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window?.google) {
      // dynamically load the Google Identity script
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);

      script.onload = () => {
        initOneTap();
      };

      return () => {
        // optionally remove the script on unmount
        // document.head.removeChild(script);
      };
    } else {
      initOneTap();
    }

    function initOneTap() {
      if (!window.google?.accounts?.id) return;

      window.google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        // Optionally customize prompt behavior
        auto_select: false,
        cancel_on_tap_outside: true,
        callback: handleCredentialResponse,
      });

      // Show the One Tap prompt (will display a modal or a small UI)
      window.google.accounts.id.prompt((notification: any) => {
        // you can inspect notification.isNotDisplayed, etc.
        // console.log("One Tap prompt:", notification);
      });
    }

    async function handleCredentialResponse(response: any) {
      const idToken = response?.credential;
      if (!idToken) return;

      // Send id_token to NextAuth credentials provider
      // provider id is "google-onetap" (matches the server)
      const res = await signIn("google-onetap", {
        id_token: idToken,
        redirect: false, // avoid redirect; we'll handle it client-side
      });

      // signIn returns { ok, error, status, url } when redirect: false
      if (res && (res as any).ok) {
        // optionally navigate after success
        window.location.href = "/dashboard"; // or use next/navigation router
      } else {
        console.error("One Tap sign-in failed", res);
      }
    }
  }, []);

  return null; // no UI — One Tap UI is injected by Google
}
