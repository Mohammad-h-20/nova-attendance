'use client';
import { useEffect } from 'react';

const SKIP = 'script,style,code,pre,kbd,textarea,.font-latin,.code-font,.font-mono,[data-latin]';
// ISO dates become 1405/10/01: dashes let RTL bidi reorder the parts ("30-10-1405").
// Tokens with Latin letters or IPs (NOVA-2026, V5L, 192.168.1.20) are codes and stay Latin.
const fa = (text: string) => text
  .replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, '$1/$2/$3')
  .replace(/[\w.:/-]*\d[\w.:/-]*/g, token => /[A-Za-z]|^\d+(\.\d+){3}/.test(token) ? token : token.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]));

function convert(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP) || !/[0-9]/.test(node.nodeValue || '')) return;
    node.nodeValue = fa(node.nodeValue || '');
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || (node as Element).matches(SKIP)) return;
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) convert(n);
}

/**
 * Shows Latin digits as Persian digits in rendered text of the Persian UI.
 * Display only: data, inputs, exports and API values keep their Latin digits.
 * Opt out with class "font-latin" or attribute data-latin (codes, keys, URLs).
 */
export default function PersianDigits({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const root = document.body;
    convert(root);
    // Observer callbacks run before paint, so Latin digits never flash on screen.
    const options = { subtree: true, childList: true, characterData: true };
    const observer = new MutationObserver(records => {
      // Pause while converting so our own edits never re-trigger the observer.
      observer.disconnect();
      for (const r of records) {
        if (r.type === 'characterData') convert(r.target);
        else r.addedNodes.forEach(convert);
      }
      observer.takeRecords();
      observer.observe(root, options);
    });
    observer.observe(root, options);
    return () => observer.disconnect();
  }, []);
  return <>{children}</>;
}
