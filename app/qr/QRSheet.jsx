import '../assets/Inter-Regular.ttf';
import { jsx, jsxs } from 'react/jsx-runtime';
import { useEffect, useState } from 'react';
import { Http } from '@ps5-react/core';
import { Button2 } from '../ui/Button.jsx';
import { EASE_OUT } from '../ui/ease.js';
import { useT } from '../i18n/index.js';
import { FocusScope, Text, View, motion } from '@ps5-react/core';
import { useQrRelay } from '../state/qr-relay.js';
import { makeKey, phoneURL, pollOnce } from './relay-client.js';
import { QRCodeView } from './QRCodeView.jsx';

function QRSheet({ maxLength, onText, onClose }) {
  const t2 = useT();
  const relay = useQrRelay();
  const [key] = (0, useState)(() => makeKey());
  const [status, setStatus] = (0, useState)({ state: "waiting", detail: null });
  (0, useEffect)(() => {
    if (!relay) return;
    let cancelled = false;
    let timeout;
    const tick = async () => {
      if (cancelled) return;
      const result = await pollOnce((url, opts) => Http.request(url, opts), relay, key);
      if (cancelled) return;
      if (result.text != null) {
        setStatus({ state: "received", detail: null });
        onText(maxLength ? result.text.slice(0, maxLength) : result.text);
        onClose();
        return;
      }
      setStatus(result.error ? { state: "error", detail: result.error } : { state: "waiting", detail: null });
      timeout = setTimeout(tick, 1500);
    };
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [relay, key, maxLength, onText, onClose]);
  const statusText = status.state === "error" ? t2("qr.error", { error: status.detail }) : status.state === "received" ? t2("qr.received") : t2("qr.waiting");
  if (!relay) return jsx(FocusScope, { trap: true, autoFocus: true, onBack: () => { onClose(); return true; }, children: jsx(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 55, backgroundColor: "#0a0a0af2", alignItems: "center", justifyContent: "center" }, children: jsxs(motion.View, { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { type: "tween", duration: 0.3, ease: EASE_OUT }, style: { width: 560, gap: 24, borderRadius: 18, borderWidth: 1, borderColor: "#fab28333", backgroundColor: "#141414", padding: 40 }, children: [jsx(Text, { style: { fontFamily: "Inter-Regular", fontSize: 30, color: "#eeeeee" }, children: t2("qr.title") }), jsx(Text, { style: { fontFamily: "Inter-Regular", fontSize: 21, color: "#808080" }, children: t2("qr.noRelay") }), jsx(Button2, { variant: "outline", autoFocus: true, label: t2("qr.close"), onPress: onClose })] }) }) });
  return jsx(FocusScope, { trap: true, autoFocus: true, onBack: () => { onClose(); return true; }, children: jsx(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 55, backgroundColor: "#0a0a0af2", alignItems: "center", justifyContent: "center" }, children: jsxs(motion.View, { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { type: "tween", duration: 0.3, ease: EASE_OUT }, style: { width: 560, gap: 24, borderRadius: 18, borderWidth: 1, borderColor: "#fab28333", backgroundColor: "#141414", padding: 40, alignItems: "center" }, children: [jsx(Text, { style: { alignSelf: "stretch", fontFamily: "Inter-Regular", fontSize: 30, color: "#eeeeee" }, children: t2("qr.title") }), jsx(QRCodeView, { value: phoneURL(relay, key), size: 420 }), jsx(Text, { style: { fontFamily: "Inter-Regular", fontSize: 21, color: "#808080", writingDirection: "ltr" }, children: phoneURL(relay, key) }), jsx(Text, { style: { fontFamily: "Inter-Regular", fontSize: 21, color: status.state === "error" ? "#fab283" : status.state === "received" ? "#fab283" : "#808080" }, children: statusText }), jsx(Button2, { variant: "outline", label: t2("qr.close"), onPress: onClose })] }) }) });
}

export { QRSheet };
