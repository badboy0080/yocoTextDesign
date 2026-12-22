"use client";

import { useEffect } from "react";

export function FeedbackMount() {
  useEffect(() => {
    if (!document.getElementById("yooco-feedback-css")) {
      const css = document.createElement("link");
      css.id = "yooco-feedback-css";
      css.rel = "stylesheet";
      css.href = "/feedback.css?v=feedback-v2";
      document.head.appendChild(css);
    }
    if (!document.getElementById("yooco-feedback-script")) {
      const script = document.createElement("script");
      script.id = "yooco-feedback-script";
      script.src = "/feedback.js?v=feedback-v2";
      script.defer = true;
      document.body.appendChild(script);
    }
  }, []);
  return null;
}
