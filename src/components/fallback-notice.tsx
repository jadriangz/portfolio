/** Says, in the language of the page, that the text below is in Spanish. */
export function FallbackNotice({ children }: { children: string }) {
  return (
    <p role="note" className="mb-8 rounded-md bg-notice px-4 py-3 text-on-notice">
      {children}
    </p>
  );
}
