import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BlogMarkdown } from "@/components/blog/BlogMarkdown";

const render = (markdown: string) => renderToStaticMarkup(<BlogMarkdown markdown={markdown} indoPakArabic />);

describe("Indo-Pak Arabic in blog posts", () => {
  it("marks a whole Arabic paragraph", () => {
    expect(render("> إِنَّ لِرَبِّكَ عَلَيْكَ حَقًّا، وَلِنَفْسِكَ")).toMatch(/<p[^>]*class="indo-pak-arabic"/);
  });

  it("marks only the Arabic inside an English sentence", () => {
    expect(render("Umar رضي الله عنه said")).toContain(
      'Umar <span class="indo-pak-inline" lang="ar">رضي الله عنه</span> said',
    );
  });

  it("leaves Urdu paragraphs and English text alone", () => {
    expect(render("ماہنامہ دارالعلوم")).not.toContain("indo-pak");
    expect(render("The Prophet ﷺ said")).not.toContain("indo-pak");
  });
});
