import type { Element, Root, RootContent, Text } from "hast";

const ARABIC_RUN = /[\u0600-\u06FF]+(?:\s+[\u0600-\u06FF]+)*/gu;
const URDU_LETTER = /[ٹڈڑںےۓہھگچپ]/u;
const LATIN_LETTER = /\p{Script=Latin}/u;

function textOf(node: Root | RootContent): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(textOf).join("") : "";
}

function splitArabic({ value }: Text): (Element | Text)[] {
  const parts: (Element | Text)[] = [];
  let end = 0;
  for (const match of value.matchAll(ARABIC_RUN)) {
    if (match.index > end) parts.push({ type: "text", value: value.slice(end, match.index) });
    parts.push({
      type: "element",
      tagName: "span",
      properties: { className: ["indo-pak-inline"], lang: "ar" },
      children: [{ type: "text", value: match[0] }],
    });
    end = match.index + match[0].length;
  }
  if (end < value.length) parts.push({ type: "text", value: value.slice(end) });
  return parts;
}

function markArabic(node: Root | Element): void {
  if (node.type === "element" && node.tagName === "p") {
    const text = textOf(node);
    if (URDU_LETTER.test(text)) return;
    if (text.search(ARABIC_RUN) !== -1 && !LATIN_LETTER.test(text)) {
      node.properties = { ...node.properties, className: ["indo-pak-arabic"], lang: "ar" };
      return;
    }
  }
  node.children = (node.children as RootContent[]).flatMap((child): RootContent[] => {
    if (child.type === "text") return splitArabic(child);
    if (child.type === "element") markArabic(child);
    return [child];
  }) as typeof node.children;
}

/** Shows Arabic in the Indo-Pak script, as whole paragraphs or inside a sentence; Urdu paragraphs are left alone. */
export function rehypeIndoPakArabic() {
  return (tree: Root) => markArabic(tree);
}
