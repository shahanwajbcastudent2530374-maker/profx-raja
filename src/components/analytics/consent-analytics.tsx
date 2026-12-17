"use client";

import * as React from "react";
import Script from "next/script";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const CONSENT_KEY = "pfr_analytics_consent";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("pfr-consent-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("pfr-consent-change", callback);
  };
}

function getSnapshot(): "granted" | "denied" | "unset" {
  const stored = window.localStorage.getItem(CONSENT_KEY);
  if (stored === "granted" || stored === "denied") return stored;
  return "unset";
}

function getServerSnapshot(): "granted" | "denied" | "unset" {
  return "denied";
}

export function ConsentAnalytics() {
  const consent = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const gaId = process.env.NEXT_PUBLIC_GA4_ID;
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  function choose(value: "granted" | "denied") {
    window.localStorage.setItem(CONSENT_KEY, value);
    window.dispatchEvent(new Event("pfr-consent-change"));
  }

  return (
    <>
      {consent === "granted" && gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
          </Script>
        </>
      )}

      {consent === "granted" && pixelId && (
        <Script id="meta-pixel-init" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js'); fbq('init', '${pixelId}'); fbq('track', 'PageView');`}
        </Script>
      )}

      {consent === "unset" && (
        <div
          role="dialog"
          aria-label="Analytics consent"
          className="fixed bottom-16 md:bottom-4 right-4 left-4 md:left-auto md:max-w-sm z-40 glass-panel rounded-2xl p-3.5 border border-gold/30 shadow-xl"
        >
          <p className="text-xs text-muted-foreground leading-relaxed">
            We use essential cookies for authentication and optional analytics to improve{" "}
            <strong className="text-foreground">ProFx Raja</strong>. See our{" "}
            <Link href="/legal/privacy" className="text-gold underline">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => choose("denied")}>
              Decline
            </Button>
            <Button variant="gold" size="sm" onClick={() => choose("granted")}>
              Accept
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
