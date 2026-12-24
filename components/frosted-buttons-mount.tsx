"use client";

import { useEffect } from "react";

export function FrostedButtonsMount() {
  useEffect(() => {
    if (document.getElementById("yooco-frosted-buttons-script")) return;
    const script = document.createElement("script");
    script.id = "yooco-frosted-buttons-script";
    script.src = "/frosted-buttons.js?v=frosted-btn-v3";
    script.defer = true;
    document.body.appendChild(script);
  }, []);
  return null;
}
