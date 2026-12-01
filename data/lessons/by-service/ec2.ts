import { Lesson } from "../../../types/lesson";

// EC2 Lessons - 50 lessons
// Total duration: 150 minutes (2.5 hours)

export const ec2Lessons: Lesson[] = [
  {
    lessonId: "ec2_lesson_1",
    title: "What is Amazon EC2?",
    service: "ec2",
    roles: ["solutions_architect", "application_architect", "software_development_engineer", "cloud_administrator", "cloud_engineer", "cloud_devops_engineer", "cloud_security_engineer", "network_engineer"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    sourceUrl: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html",
    content: [
      {
        type: "text",
        text: "Amazon Elastic Compute Cloud (EC2) provides scalable computing capacity in the AWS cloud. It eliminates the need to invest in hardware upfront, so you can develop and deploy applications faster.",
      },
      {
        type: "quiz",
        question: "What does EC2 stand for?",
        options: ["Elastic Compute Cloud", "Elastic Container Cloud", "Enterprise Cloud Capacity", "Elastic Cloud Computing"],
        correctAnswer: "Elastic Compute Cloud",
        explanation: "EC2 stands for Amazon Elastic Compute Cloud, providing resizable virtual servers in AWS.",
      },
    ],
  },
  {
    lessonId: "ec2_lesson_2",
    title: "EC2 Pricing Models",
    service: "ec2",
    roles: ["solutions_architect", "application_architect", "cloud_administrator", "cloud_engineer", "cloud_devops_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 75,
    isAdventure: false,
    prerequisiteLessons: ["ec2_lesson_1"],
    content: [
      {
        type: "match_pairs",
        question: "Match each EC2 purchasing option to its best use case:",
        pairs: [
          { left: "On-Demand", right: "Short-term unpredictable workloads" },
          { left: "Reserved Instances", right: "Steady-state 1 or 3 year workloads" },
          { left: "Spot Instances", right: "Fault-tolerant batch jobs" },
        ],
        explanation: "Spot Instances offer up to 90% savings for interruptible workloads.",
      },
    ],
  },
  {
    lessonId: "ec2_lesson_3",
    title: "Listing EC2 Instances via AWS CLI",
    service: "ec2",
    roles: ["cloud_administrator", "cloud_engineer", "cloud_devops_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 75,
    isAdventure: false,
    prerequisiteLessons: ["ec2_lesson_2"],
    content: [
      {
        type: "cli_builder",
        question: "Build the AWS CLI command to list EC2 instances:",
        tokens: ["aws", "ec2", "describe-instances", "list-buckets", "--dry-run"],
        expectedTokens: ["aws", "ec2", "describe-instances"],
        explanation: "aws ec2 describe-instances retrieves metadata for your EC2 instances.",
      },
    ],
  },
];
