import { Lesson } from "../../../types/lesson";

export const route53Lessons: Lesson[] = [
  {
    lessonId: "route53_lesson_1",
    title: "Route 53 Hosted Zones & Alias Records",
    service: "route53",
    roles: ["solutions_architect", "cloud_engineer", "cloud_devops_engineer"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    examDomains: ["CLF-C02", "SAA-C03"],
    sourceUrl: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html",
    content: [
      {
        type: "text",
        text: "Amazon Route 53 Alias records map your zone apex (e.g., example.com) directly to AWS resources like CloudFront distributions, ALBs, or S3 website endpoints—with zero extra DNS query charges.",
      },
      {
        type: "quiz",
        question: "Why should you use an Alias record instead of a CNAME at the zone apex (example.com)?",
        options: [
          "DNS standards forbid CNAME at the zone apex",
          "CNAME records only support IPv6",
          "Alias records bypass TLS certificates",
          "CNAME records cost 10x more",
        ],
        correctAnswer: "DNS standards forbid CNAME at the zone apex",
        explanation: "Route 53 Alias records work at the root/apex domain and automatically track AWS resource IP changes.",
      },
    ],
  },
  {
    lessonId: "route53_lesson_2",
    title: "Route 53 Routing Policies",
    service: "route53",
    roles: ["solutions_architect", "application_architect", "cloud_engineer"],
    durationSeconds: 210,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["SAA-C03", "SOA-C02"],
    prerequisiteLessons: ["route53_lesson_1"],
    sourceUrl: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html",
    content: [
      {
        type: "match_pairs",
        question: "Match each Route 53 routing policy to its use case:",
        pairs: [
          { left: "Weighted", right: "Canary testing (90% v1, 10% v2)" },
          { left: "Latency", right: "Route users to lowest-RTT AWS Region" },
          { left: "Failover", right: "Active-passive disaster recovery" },
          { left: "Geolocation", right: "Restrict content by user country" },
        ],
        explanation: "Route 53 supports Simple, Weighted, Latency, Failover, Geolocation, Geoproximity, IP-based, and Multivalue Answer routing.",
      },
    ],
  },
  {
    lessonId: "route53_lesson_3",
    title: "Global Edge-to-Compute Request Flow",
    service: "route53",
    roles: ["solutions_architect", "cloud_devops_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 70,
    isAdventure: false,
    examDomains: ["SAA-C03"],
    prerequisiteLessons: ["route53_lesson_2"],
    sourceUrl: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html",
    content: [
      {
        type: "architecture_builder",
        question: "Assemble the global AWS web request flow in order:",
        tokens: ["Route 53", "CloudFront", "ALB", "ECS Fargate", "Client"],
        expectedTokens: ["Client", "Route 53", "CloudFront", "ALB", "ECS Fargate"],
        explanation: "Clients resolve DNS via Route 53, hit CloudFront edge caching/WAF, then forward dynamic requests to an ALB and ECS Fargate.",
      },
    ],
  },
];
