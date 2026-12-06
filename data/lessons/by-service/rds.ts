import { Lesson } from "../../../types/lesson";

export const rdsLessons: Lesson[] = [
  {
    lessonId: "rds_lesson_1",
    title: "Amazon RDS Multi-AZ vs Read Replicas",
    service: "rds",
    roles: ["solutions_architect", "cloud_engineer", "software_development_engineer", "data_engineer"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    examDomains: ["CLF-C02", "SAA-C03"],
    sourceUrl: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html",
    content: [
      {
        type: "text",
        text: "Amazon RDS Multi-AZ synchronously replicates data to a standby instance in another Availability Zone for automatic failover. Read Replicas use asynchronous replication to scale read-heavy workloads.",
      },
      {
        type: "match_pairs",
        question: "Match each RDS feature to its primary purpose:",
        pairs: [
          { left: "Multi-AZ Standby", right: "High availability & automatic failover" },
          { left: "Read Replica", right: "Scale read-heavy analytics queries" },
          { left: "RDS Proxy", right: "Connection pooling for Lambda" },
        ],
        explanation: "Use Multi-AZ for resilience and Read Replicas or RDS Proxy for read/connection scaling.",
      },
    ],
  },
  {
    lessonId: "rds_lesson_2",
    title: "Amazon Aurora Architecture",
    service: "rds",
    roles: ["solutions_architect", "application_architect", "data_engineer"],
    durationSeconds: 210,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["SAA-C03", "DVA-C02"],
    prerequisiteLessons: ["rds_lesson_1"],
    sourceUrl: "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html",
    content: [
      {
        type: "text",
        text: "Amazon Aurora replicates 6 copies of your data across 3 Availability Zones in a shared distributed storage volume, supporting up to 15 low-latency read replicas and Aurora Serverless v2 auto-scaling.",
      },
      {
        type: "quiz",
        question: "How many copies of data does Amazon Aurora's distributed storage maintain across 3 AZs?",
        options: ["2 copies", "4 copies", "6 copies", "1 copy per AZ (3 copies)"],
        correctAnswer: "6 copies",
        explanation: "Aurora writes 6 copies across 3 AZs (2 per AZ) and tolerates losing 2 copies without affecting write availability.",
      },
    ],
  },
  {
    lessonId: "rds_lesson_3",
    title: "RDS Backups & Point-in-Time Recovery",
    service: "rds",
    roles: ["cloud_administrator", "cloud_engineer", "solutions_architect"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 60,
    isAdventure: false,
    examDomains: ["SOA-C02", "SAA-C03"],
    prerequisiteLessons: ["rds_lesson_2"],
    sourceUrl: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html",
    content: [
      {
        type: "text",
        text: "RDS Automated Backups combine daily snapshots with transaction logs to enable Point-in-Time Recovery (PITR) down to the second within the retention window (1–35 days).",
      },
      {
        type: "quiz",
        question: "Which backup type persists even after you delete the RDS DB instance?",
        options: [
          "Automated daily backups",
          "Manual DB Snapshots",
          "Read Replica logs",
          "Parameter Groups",
        ],
        correctAnswer: "Manual DB Snapshots",
        explanation: "Automated backups are deleted with the DB instance unless retained, whereas Manual DB Snapshots persist until explicitly deleted.",
      },
    ],
  },
];
