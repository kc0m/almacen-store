import qrcode from './qrcode-lib.js';

function qrMatrix(text) {
  const code = qrcode(0, 'M');
  code.addData(text);
  code.make();
  const count = code.getModuleCount();
  return { count, isDark: (row, col) => code.isDark(row, col) };
}

export { qrMatrix };
