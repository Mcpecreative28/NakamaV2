import DOMPurify from "isomorphic-dompurify";

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ["p", "br", "a", "strong", "em", "ul", "ol", "li", "blockquote", "code", "pre"],
    ALLOWED_ATTR: ["href"],
    ALLOW_DATA_ATTR: false
  });
}
