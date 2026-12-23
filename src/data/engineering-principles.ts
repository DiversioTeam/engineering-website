export interface EngineeringPrinciple {
  label: string;
  description: string;
}

export const engineeringPrinciples: EngineeringPrinciple[] = [
  {
    label: "Put Diversio and clients first",
    description:
      "We pick what's best for the company and the people using the product, even when it's more work for us.",
  },
  {
    label: "High ownership beats waiting",
    description:
      "If you see something broken then have a go at fixing it, and ask for help if you're stuck.",
  },
  {
    label: "Curiosity should reach the whole system",
    description:
      "When something breaks we try to find out why it happened, even if that means going through parts of the system we don't usually work on.",
  },
  {
    label: "Respect and humility make the team stronger",
    description:
      "Anyone can have the better idea so we listen to each other, and we make time to help people outside engineering too.",
  },
  {
    label: "Details matter, especially under pressure",
    description:
      "Small misses usually turn into bigger ones at a bad time, so we try to stay calm and still check things properly.",
  },
  {
    label: "Keep learning and think long term",
    description:
      "We'd rather spend a bit longer on something now than redo it in six months, and what we learn goes into a doc or a tool.",
  },
];
