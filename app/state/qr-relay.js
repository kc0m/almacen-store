import { useEffect, useState } from 'react';
import { loadList, saveList } from './saved.js';
import { normalizeRelay } from '../qr/relay-client.js';

// The QR key's relay address lives in settings.json beside the pkg mode.
var SETTINGS = "settings.json";
var saved = loadList(SETTINGS, "settings").qrRelay;
var relay = normalizeRelay(saved) || "";
var listeners = /* @__PURE__ */ new Set();

function qrRelay() {
  return relay;
}

function setQrRelay(next) {
  const value = normalizeRelay(next);
  if (!value) throw new Error("invalid relay address");
  if (value === relay) return;
  relay = value;
  const { qrRelay: _old, ...settings } = loadList(SETTINGS, "settings");
  saveList(SETTINGS, "settings", { ...settings, qrRelay: relay });
  for (const listener of listeners) listener(relay);
}

function useQrRelay() {
  const [value, setValue] = (0, useState)(relay);
  (0, useEffect)(() => {
    listeners.add(setValue);
    setValue(relay);
    return () => listeners.delete(setValue);
  }, []);
  return value;
}

export { qrRelay, setQrRelay, useQrRelay };
