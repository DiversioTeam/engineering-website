// Numbers and stories for /internships. No names, and nothing that would point to one person.
export const internshipProgramSnapshot = { shippedChangesValue: "275+", since: "2022" } as const;
export interface InternshipStory { title: string; paragraphs: string[]; stack: string[] }
export const internshipStories: InternshipStory[] = [
  {
    title: "Importing survey data",
    paragraphs: [
      "This one is about how survey data gets into the product. Reading files that never look quite the same, checking them, filling in what's missing, and an admin page for the people who do this every day.",
      "It used to be manual and easy to get wrong. Now someone approves an import before it runs, and we can roll it back if there's a problem with it. The analytics that come after the import were part of it too, so the changes went through the backend, the dashboard and our shared components.",
    ],
    stack: ["django", "python", "postgresql", "react", "typescript"],
  },
  {
    title: "Small fixes first, bigger systems later",
    paragraphs: [
      "Several interns started with scripts and small bug fixes. Later on they were changing models, building notification systems and profile APIs, and making our parsers less fragile.",
      "Nobody plans that from the start. You usually get asked to do more once you know how things fit together, and then it goes quite quickly.",
    ],
    stack: ["django", "redis", "circleci", "aws"],
  },
];
