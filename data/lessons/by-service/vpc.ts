import { Lesson } from "../../../types/lesson";

// VPC (Virtual Private Cloud) Lessons - 50 lessons
// Total duration: 150 minutes (2.5 hours)

export const vpcLessons: Lesson[] = [
  {
    lessonId: "vpc_lesson_1",
    title: "What is Amazon VPC?",
    service: "vpc",
    roles: ["solutions_architect", "cloud_administrator", "cloud_engineer", "cloud_devops_engineer", "cloud_security_engineer", "cloud_security_architect", "network_engineer"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    sourceUrl: "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html",
    content: [
      {
        type: "text",
        text: "Amazon Virtual Private Cloud (VPC) lets you provision a logically isolated section of the AWS Cloud where you can launch AWS resources in a virtual network that you define.",
      },
      {
        type: "quiz",
        question: "What does VPC provide?",
        options: ["Isolated network environment", "Database storage", "Compute power", "Content delivery"],
        correctAnswer: "Isolated network environment",
        explanation: "A VPC is your logically isolated virtual network inside AWS.",
      },
    ],
  },
  {
    lessonId: "vpc_lesson_2",
    title: "Public vs Private Subnets & Gateways",
    service: "vpc",
    roles: ["solutions_architect", "cloud_administrator", "cloud_engineer", "cloud_devops_engineer", "network_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 75,
    isAdventure: false,
    prerequisiteLessons: ["vpc_lesson_1"],
    content: [
      {
        type: "match_pairs",
        question: "Match each VPC component to its role:",
        pairs: [
          { left: "Internet Gateway", right: "Direct internet access for public subnets" },
          { left: "NAT Gateway", right: "Outbound internet for private subnets" },
          { left: "Security Group", right: "Stateful instance-level firewall" },
        ],
        explanation: "Security Groups are stateful; Network ACLs are stateless.",
      },
    ],
  },
];
