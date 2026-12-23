export interface EngineeringPractice {
  title: string;
  body: string;
  relatedHref: string;
  relatedLabel: string;
}

export const engineeringPractices: EngineeringPractice[] = [
  {
    title: "Keep pull requests small",
    body: "It's quite hard to review a big diff properly. So we split the work early and ask for a review while we still remember why we did something a certain way. If the reviewer can't keep the whole change in their head then it's probably too big.",
    relatedHref: "/blog/how-we-use-ai-like-engineers",
    relatedLabel: "How we use AI like engineers",
  },
  {
    title: "Add a test with every bug fix",
    body: "The test should fail without the fix and pass with it. That's how the person reviewing it knows that the bug was real and that it's actually fixed.",
    relatedHref: "/tools/local-ci",
    relatedLabel: "Where those tests run",
  },
  {
    title: "Check against realistic data",
    body: "We check queries, migrations and big data changes against realistic data before merging them. A migration can take a second on your laptop and then lock a table for minutes in production.",
    relatedHref: "/blog/protecting-our-own-tenant-in-a-multi-tenant-saas",
    relatedLabel: "Protecting our own tenant",
  },
  {
    title: "Build something when it keeps coming up",
    body: "Most of the things on this site started with someone complaining about the same problem again. Sometimes adding a line to a doc is enough, and sometimes we end up building a whole tool for it.",
    relatedHref: "/tools",
    relatedLabel: "What came out of it",
  },
];
