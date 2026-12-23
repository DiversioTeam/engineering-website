export interface EngineeringPrinciple {
  label: string;
  description: string;
}

export const engineeringPrinciples: EngineeringPrinciple[] = [
  {
    label: "Doing the extra work ourselves",
    description:
      "When something would be easier for the people using the product but more work for us, we do the extra work.",
  },
  {
    label: "Fixing a problem you notice",
    description:
      "If you see something broken, try to fix it, and ask for help if you're stuck.",
  },
  {
    label: "Finding out why something broke",
    description:
      "When something breaks we try to find out why it happened, even if that means going through parts of the system we don't usually work on.",
  },
  {
    label: "Helping people outside engineering",
    description:
      "People from other teams ask us for help or notice that something looks wrong. We make time for that, and listen when they have a better idea.",
  },
  {
    label: "Checking things when you're in a hurry",
    description:
      "Small mistakes usually turn into bigger ones at a bad time, so everything still goes through the checks and a review.",
  },
  {
    label: "Avoiding repeat work",
    description:
      "We spend more time on something now if it means that we don't have to redo it in six months. What we learn goes into a doc or a tool.",
  },
];
