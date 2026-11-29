import { jsx, jsxs } from 'react/jsx-runtime';
import { Text, View } from '@ps5-react/core';
import { qrMatrix } from './qr-matrix.js';

function QRCodeView({ value, size = 420 }) {
  try {
    const { count, isDark } = qrMatrix(value);
    const cell = Math.max(2, Math.floor(size / (count + 8)));
    const rows = Array.from({ length: count }, (_, row) => {
      const runs = [];
      let start = -1;
      for (let col = 0; col <= count; col += 1) {
        if (col < count && isDark(row, col)) {
          if (start < 0) start = col;
        } else if (start >= 0) {
          runs.push(jsx(View, { style: { position: "absolute", left: start * cell, width: (col - start) * cell, height: cell, backgroundColor: "#111111" } }, start));
          start = -1;
        }
      }
      return jsx(View, { style: { height: cell, position: "relative" }, children: runs }, row);
    });
    return jsxs(View, { style: { width: size, height: size, borderRadius: 12, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center" }, children: jsxs(View, { style: { width: count * cell, height: count * cell }, children: rows }) });
  } catch (error) {
    return jsx(Text, { children: error.message });
  }
}

export { QRCodeView };
