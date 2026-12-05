"use client";

import React, { useEffect } from "react";
import Script from "next/script";
import { captureAttribution } from "@/lib/analytics";

const GA4_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim() || "";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "";

/**
 * Single-installation GA4 / GTM loader and UTM attribution capture.
 * Never loads duplicate scripts and never injects trackers if env IDs are unset.
 */
export function AnalyticsProvider() {
  useEffect(() => {
    captureAttribution();
    if (typeof window !== "undefined") {
      window.__physiosphereAnalyticsLoaded = true;
    }
  }, []);

  return (
    <>
      {GTM_ID ? (
        <Script
          id="physiosphere-gtm"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){if(w.__psGtmInit)return;w.__psGtmInit=true;w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
          }}
        />
      ) : null}

      {GA4_ID && !GTM_ID ? (
        <>
          <Script
            id="physiosphere-ga4-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`}
            strategy="afterInteractive"
          />
          <Script
            id="physiosphere-ga4-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;if(!window.__psGa4Init){window.__psGa4Init=true;gtag('js',new Date());gtag('config','${GA4_ID}',{anonymize_ip:true,allow_google_signals:false});}`,
            }}
          />
        </>
      ) : null}
    </>
  );
}
