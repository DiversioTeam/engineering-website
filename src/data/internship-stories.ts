export const internshipProgramSnapshot = { shippedChangesValue: "275+", since: "2022" } as const;

export interface InternshipStory { title: string; paragraphs: string[]; workedWith: string }

export const internshipStories: InternshipStory[] = [
  {
    title: "Importing survey data",
    paragraphs: [
      "One of our interns worked on how survey data gets into the product, which included reading the files, checking and enriching them, and the admin workflows around it.",
      "It used to be manual and easy to get wrong. Now someone approves an import before it runs, and we can roll it back if there's a problem with it. They also worked on the analytics that come after the import, so the changes went through the backend, the dashboard and our shared components.",
    ],
    workedWith: "Django, PostgreSQL, React, TypeScript",
  },
  {
    title: "Starting with small fixes",
    paragraphs: [
      "Several interns started with scripts and small bug fixes, and later on they were changing models, building notification systems and profile APIs, and making our parsers less fragile. You usually get asked to do more of that once you know how things fit together.",
    ],
    workedWith: "Django, async workers, CircleCI, AWS",
  },
];
