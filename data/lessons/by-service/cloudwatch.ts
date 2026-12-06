import { Lesson } from "../../../types/lesson";

export const cloudwatchLessons: Lesson[] = [
  {
    lessonId: "cw_lesson_1",
    title: "CloudWatch vs CloudTrail vs Config",
    service: "cloudwatch",
    roles: ["cloud_administrator", "cloud_engineer", "cloud_devops_engineer", "cloud_security_engineer"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    examDomains: ["CLF-C02", "SOA-C02", "SAA-C03"],
    sourceUrl: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html",
    content: [
      {
        type: "match_pairs",
        question: "Match each AWS observability service to what it tracks:",
        pairs: [
          { left: "CloudWatch", right: "Metrics, logs, and performance alarms" },
          { left: "CloudTrail", right: "Who made which AWS API call & when" },
          { left: "AWS Config", right: "Resource configuration history & compliance" },
        ],
        explanation: "CloudWatch monitors performance; CloudTrail audits API activity; AWS Config tracks configuration compliance.",
      },
    ],
  },
  {
    lessonId: "cw_lesson_2",
    title: "CloudWatch Alarms & Auto Scaling",
    service: "cloudwatch",
    roles: ["cloud_administrator", "cloud_devops_engineer", "solutions_architect"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 60,
    isAdventure: false,
    examDomains: ["SOA-C02", "SAA-C03"],
    prerequisiteLessons: ["cw_lesson_1"],
    sourceUrl: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html",
    content: [
      {
        type: "quiz",
        question: "Which CloudWatch Alarm state indicates the metric has crossed your defined threshold?",
        options: ["OK", "ALARM", "INSUFFICIENT_DATA", "THROTTLED"],
        correctAnswer: "ALARM",
        explanation: "CloudWatch Alarms transition between OK, ALARM, and INSUFFICIENT_DATA.",
      },
    ],
  },
  {
    lessonId: "cw_lesson_3",
    title: "Security Audit IAM Policy Check",
    service: "cloudwatch",
    roles: ["cloud_security_engineer", "devsecops_engineer"],
    durationSeconds: 180,
    difficulty: "hard",
    xpReward: 75,
    isAdventure: false,
    examDomains: ["SOA-C02", "SAA-C03"],
    prerequisiteLessons: ["cw_lesson_2"],
    sourceUrl: "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html",
    content: [
      {
        type: "iam_bug_hunt",
        code: `{
  "Effect": "Allow",
  "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail"],
  "Resource": "*"
}`,
        question: "Why is granting these CloudTrail actions to regular developers dangerous?",
        options: [
          "An attacker could disable audit logging to hide their tracks",
          "It stops CloudWatch metrics from billing",
          "It deletes S3 buckets automatically",
          "CloudTrail actions require a VPC endpoint",
        ],
        correctAnswer: "An attacker could disable audit logging to hide their tracks",
        explanation: "Restrict StopLogging and DeleteTrail strictly to break-glass security admin roles, and enable Log File Validation.",
      },
    ],
  },
];
