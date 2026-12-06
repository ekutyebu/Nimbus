import { Lesson } from "../../../types/lesson";

export const iacLessons: Lesson[] = [
  {
    lessonId: "iac_lesson_1",
    title: "CloudFormation Stacks & Drift Detection",
    service: "iac",
    roles: ["cloud_devops_engineer", "cloud_engineer", "solutions_architect"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    examDomains: ["CLF-C02", "SOA-C02", "DVA-C02"],
    sourceUrl: "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html",
    content: [
      {
        type: "text",
        text: "AWS CloudFormation provisions AWS infrastructure declaratively using YAML/JSON templates. Change Sets preview updates before applying them, and Drift Detection identifies manual console edits.",
      },
      {
        type: "quiz",
        question: "How do you preview what resources CloudFormation will add, modify, or delete before updating a production stack?",
        options: [
          "Create and review a Change Set",
          "Run Drift Detection after deleting the stack",
          "Disable Termination Protection",
          "Edit the EC2 instance directly",
        ],
        correctAnswer: "Create and review a Change Set",
        explanation: "Change Sets show exact resource replacements or deletions before you execute the stack update.",
      },
    ],
  },
  {
    lessonId: "iac_lesson_2",
    title: "AWS CDK Constructs & Synth",
    service: "iac",
    roles: ["software_development_engineer", "cloud_devops_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["DVA-C02", "SAA-C03"],
    prerequisiteLessons: ["iac_lesson_1"],
    sourceUrl: "https://docs.aws.amazon.com/cdk/v2/guide/home.html",
    content: [
      {
        type: "cli_builder",
        question: "Build the AWS CDK command to synthesize CloudFormation templates and deploy:",
        tokens: ["cdk", "deploy", "--require-approval", "never"],
        expectedTokens: ["cdk", "deploy", "--require-approval", "never"],
        explanation: "AWS CDK compiles TypeScript/Python constructs into CloudFormation templates (`cdk synth`) and deploys them (`cdk deploy`).",
      },
    ],
  },
  {
    lessonId: "iac_lesson_3",
    title: "IaC Delivery Pipeline",
    service: "iac",
    roles: ["cloud_devops_engineer", "solutions_architect"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["DVA-C02", "SOA-C02"],
    prerequisiteLessons: ["iac_lesson_2"],
    sourceUrl: "https://docs.aws.amazon.com/cdk/v2/guide/cdk_pipeline.html",
    content: [
      {
        type: "architecture_builder",
        question: "Assemble the Infrastructure-as-Code deployment flow:",
        tokens: ["CloudFormation Stack", "Git Push", "CDK Synth", "Change Set"],
        expectedTokens: ["Git Push", "CDK Synth", "Change Set", "CloudFormation Stack"],
        explanation: "Code changes trigger CDK Synth, generate a CloudFormation Change Set for review, and update the target Stack.",
      },
    ],
  },
];
