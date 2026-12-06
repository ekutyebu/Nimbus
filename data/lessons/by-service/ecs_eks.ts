import { Lesson } from "../../../types/lesson";

export const ecsEksLessons: Lesson[] = [
  {
    lessonId: "ecs_eks_lesson_1",
    title: "Amazon ECS vs EKS & AWS Fargate",
    service: "ecs_eks",
    roles: ["cloud_devops_engineer", "solutions_architect", "cloud_engineer"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    examDomains: ["CLF-C02", "SAA-C03"],
    sourceUrl: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html",
    content: [
      {
        type: "text",
        text: "Amazon ECS is AWS's opinionated container orchestrator, while Amazon EKS runs managed upstream Kubernetes. AWS Fargate is a serverless compute engine for both ECS and EKS that removes EC2 node patching.",
      },
      {
        type: "match_pairs",
        question: "Match each container option to its description:",
        pairs: [
          { left: "AWS Fargate", right: "Serverless container compute (no EC2)" },
          { left: "Amazon EKS", right: "Managed Kubernetes control plane" },
          { left: "ECS Task Role", right: "IAM permissions for container code" },
        ],
        explanation: "Use ECS Task Roles for least-privilege AWS SDK access inside containers.",
      },
    ],
  },
  {
    lessonId: "ecs_eks_lesson_2",
    title: "ECS Task Execution Role vs Task Role",
    service: "ecs_eks",
    roles: ["cloud_devops_engineer", "devsecops_engineer", "cloud_security_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["DVA-C02", "SAA-C03"],
    prerequisiteLessons: ["ecs_eks_lesson_1"],
    sourceUrl: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_IAM_roles.html",
    content: [
      {
        type: "quiz",
        question: "Your ECS container needs to read secrets from Secrets Manager at runtime in Python. Which IAM role grants that permission?",
        options: [
          "ECS Task Role (taskRoleArn)",
          "ECS Task Execution Role (executionRoleArn)",
          "EC2 Root Profile",
          "ECR Repository Policy",
        ],
        correctAnswer: "ECS Task Role (taskRoleArn)",
        explanation: "The Task Execution Role lets the ECS agent pull images and send logs; the Task Role grants permissions to your application code.",
      },
    ],
  },
  {
    lessonId: "ecs_eks_lesson_3",
    title: "Container Deployment Flow",
    service: "ecs_eks",
    roles: ["cloud_devops_engineer", "software_development_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["DVA-C02", "SOA-C02"],
    prerequisiteLessons: ["ecs_eks_lesson_2"],
    sourceUrl: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-fargate.html",
    content: [
      {
        type: "architecture_builder",
        question: "Order the ECS Fargate CI/CD container rollout:",
        tokens: ["ECS Service", "ECR Image", "ALB Target Group", "CodeBuild"],
        expectedTokens: ["CodeBuild", "ECR Image", "ECS Service", "ALB Target Group"],
        explanation: "CodeBuild pushes the Docker image to ECR, ECS Service launches Fargate tasks, and ALB routes traffic to healthy targets.",
      },
    ],
  },
];
