import { Lesson } from "../../../types/lesson";

// IAM (Identity and Access Management) Lessons - 50 lessons
// Total duration: 150 minutes (2.5 hours)

export const iamLessons: Lesson[] = [
  {
    lessonId: "iam_lesson_1",
    title: "What is AWS IAM?",
    service: "iam",
    roles: ["solutions_architect", "application_architect", "cloud_administrator", "cloud_engineer", "cloud_devops_engineer", "devsecops_engineer", "cloud_security_engineer", "cloud_security_architect", "software_development_engineer"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    sourceUrl: "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html",
    content: [
      {
        type: "text",
        text: "AWS Identity and Access Management (IAM) enables you to manage access to AWS services and resources securely. Using IAM, you can create and manage AWS users and groups, and use permissions to allow and deny their access to AWS resources.",
      },
      {
        type: "quiz",
        question: "What is the principle of least privilege?",
        options: ["Give users only the permissions they need", "Give users maximum permissions", "Give no permissions by default", "Give everyone admin access"],
        correctAnswer: "Give users only the permissions they need",
        explanation: "Least privilege reduces blast radius by granting only the minimum permissions required for a task.",
      },
    ],
  },
  {
    lessonId: "iam_lesson_2",
    title: "IAM Users, Groups, and Roles",
    service: "iam",
    roles: ["solutions_architect", "application_architect", "cloud_administrator", "cloud_engineer", "cloud_devops_engineer", "devsecops_engineer", "cloud_security_engineer", "cloud_security_architect"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    sourceUrl: "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html",
    prerequisiteLessons: ["iam_lesson_1"],
    content: [
      {
        type: "text",
        text: "IAM Roles provide temporary security credentials for AWS services or federated users instead of long-term access keys.",
      },
      {
        type: "match_pairs",
        question: "Match each IAM entity to its purpose:",
        pairs: [
          { left: "IAM User", right: "Long-term identity for a person" },
          { left: "IAM Group", right: "Collection of IAM users" },
          { left: "IAM Role", right: "Temporary assumed permissions" },
        ],
        explanation: "Roles issue short-lived STS credentials and are preferred over static keys.",
      },
    ],
  },
  {
    lessonId: "iam_lesson_3",
    title: "Inspecting Caller Identity via AWS CLI",
    service: "iam",
    roles: ["cloud_administrator", "cloud_engineer", "cloud_devops_engineer", "devsecops_engineer", "cloud_security_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 75,
    isAdventure: false,
    prerequisiteLessons: ["iam_lesson_2"],
    content: [
      {
        type: "cli_builder",
        question: "Build the AWS CLI command to verify your active IAM identity:",
        tokens: ["aws", "sts", "get-caller-identity", "--profile", "prod"],
        expectedTokens: ["aws", "sts", "get-caller-identity"],
        explanation: "aws sts get-caller-identity returns the Account, UserId, and Arn of the active credentials.",
      },
    ],
  },
];
