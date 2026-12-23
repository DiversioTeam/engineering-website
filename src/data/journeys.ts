// The things you can follow on the /systems map. Each step is at one logo:
// a slug from engineering-stack.ts, or one of our own tools.
export interface Journey { id: string; name: string; steps: [at: string, says: string][] }
export const journeys: Journey[] = [
  { id: "dashboard", name: "Someone opens the dashboard", steps: [
    ["aws", "The browser gets the page from a server close by. These are only the files, without any data in them."],
    ["react", "React starts up and loads the code for the page they're on, and nothing else."],
    ["django", "The page asks our API for the results. Django checks who's asking and which companies they're allowed to see."],
    ["postgresql", "PostgreSQL goes through the responses."],
    ["python", "Python turns them into scores, using the same calculation for every company."],
    ["diversio", "The numbers go back to the browser and into charts from our design system."],
  ] },
  { id: "response", name: "Someone answers a survey", steps: [
    ["django", "The survey provider tells us there's a new response. We check that it's really them, and fetch the whole thing."],
    ["postgresql", "We save it exactly the way we got it, before doing anything else. If something goes wrong after this, we still have the original."],
    ["python", "Now we turn it into answers that the product can use. This is a separate step, so if it fails we can just run it again."],
    ["react", "It shows up in the results."],
  ] },
  { id: "insights", name: "The dashboard needs a big calculation", steps: [
    ["react", "The dashboard asks what stands out in these results."],
    ["django", "Django makes a key out of everything that the answer depends on."],
    ["redis", "If there's something saved under that key, you get it right away and we're done here."],
    ["python", "If not, a worker starts on it in the background. The dashboard says that it's working on it, and checks back."],
    ["postgresql", "The worker reads all of the responses and goes through every group."],
    ["redis", "It saves the result, so the next person doesn't have to wait."],
    ["react", "The dashboard shows it the next time it checks."],
  ] },
  { id: "change", name: "We change the product", steps: [
    ["slack", "Someone notices that something's off and says so in Slack."],
    ["courage", "Courage looks into it, or one of us does."],
    ["dev-center", "The work gets its own copy of the whole product, so it can't get in the way of anything else."],
    ["claude-code", "An agent usually writes the code, and one of us decides what it should be doing."],
    ["local-ci", "All the checks run on our own machine, against that exact commit."],
    ["github", "Then there's a pull request."],
    ["little-person", "little-person reviews it, and so does one of us. A person does the merging."],
    ["circleci", "CircleCI builds it and deploys it to staging, and then someone presses the button for production."],
    ["aws", "It's live."],
    ["sentry", "We watch Sentry for a while, to see if there are any new errors."],
  ] },
  { id: "tool", name: "We build a tool", steps: [
    ["rex", "This is how rextop started. We have a lot of agents open in Rex, on machines that we never restart, and they kept leaving browsers and servers running."],
    ["claude-code", "We decide what it should do, and an agent writes most of the code."],
    ["rust", "This one is in Rust. local-ci and Site Lens are in Go. Either way you get one file, with nothing else to install."],
    ["local-ci", "local-ci runs the checks on it."],
    ["github", "It goes through pull requests like everything else, and the code is public."],
    ["homebrew", "You can install it with Homebrew, and that's how we install it too."],
  ] },
  { id: "infrastructure", name: "We change a server", steps: [
    ["terraform", "Nobody clicks around in the AWS console for this. The change is written down in Terraform."],
    ["github", "It's a pull request like any other."],
    ["local-ci", "The checks look for things like open ports and missing encryption."],
    ["terragrunt", "One of us looks at the plan, which lists everything that would change."],
    ["aws", "It goes to staging first, and then to one production environment at a time."],
  ] },
  { id: "design", name: "We change a button", steps: [
    ["diversio", "The button lives in our design system and not in the app."],
    ["storybook", "It gets a story, so you can see every version of it next to each other."],
    ["github", "After the review it's published as a new version of the package."],
    ["react", "Each app upgrades when it's ready, so changing a button can't break an app that nobody was looking at."],
  ] },
];
