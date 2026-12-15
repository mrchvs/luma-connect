// The two editorial sections of the site. Markdown files live in src/content/<key>/.
export type SectionKey = "guides" | "blog";

export interface SectionConfig {
  key: SectionKey;
  path: string;
  nav: string;
  listTitle: string;
  listDescription: string;
  h1: string;
  intro: string;
  empty: string;
  read: string;
  back: string;
  collectionName: string;
}

export const SECTIONS: Record<SectionKey, SectionConfig> = {
  guides: {
    key: "guides",
    path: "/guides",
    nav: "Guides",
    listTitle: "Guides for women founders | Luma Circle",
    listDescription:
      "Practical, step-by-step guides for women founders: templates, checklists and simple systems you can use in your own business this week.",
    h1: "Guides for women founders",
    intro: "Practical, step-by-step guides with templates and checklists you can use in your own business this week.",
    empty: "Our first guides are on their way.",
    read: "Read the guide →",
    back: "← All guides",
    collectionName: "Luma Circle Guides",
  },
  blog: {
    key: "blog",
    path: "/blog",
    nav: "Blog",
    listTitle: "Blog | Luma Circle",
    listDescription:
      "Stories, lessons and perspectives from women building businesses on their own, and from the community behind Luma Circle.",
    h1: "The Luma Circle blog",
    intro: "Stories, lessons and perspectives from women building on their own.",
    empty: "Our first articles are on their way.",
    read: "Read the article →",
    back: "← All articles",
    collectionName: "Luma Circle Blog",
  },
};
