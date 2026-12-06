import { Lesson } from "../../../types/lesson";

export const sqsSnsLessons: Lesson[] = [
  {
    lessonId: "sqs_sns_lesson_1",
    title: "SQS Queues vs SNS Topics",
    service: "sqs_sns",
    roles: ["solutions_architect", "software_development_engineer", "application_architect"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    examDomains: ["CLF-C02", "SAA-C03", "DVA-C02"],
    sourceUrl: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html",
    content: [
      {
        type: "text",
        text: "Amazon SQS is a pull-based message queue for decoupling producers and consumers. Amazon SNS is a push-based pub/sub topic that fans out messages to multiple subscribers simultaneously.",
      },
      {
        type: "match_pairs",
        question: "Match each messaging pattern to the right AWS service:",
        pairs: [
          { left: "Pull-based worker queue", right: "Amazon SQS" },
          { left: "Pub/sub fan-out to many", right: "Amazon SNS" },
          { left: "Poison-pill message isolation", right: "Dead-Letter Queue (DLQ)" },
        ],
        explanation: "Combine SNS + SQS for fan-out with durable per-consumer buffering and DLQs for failed messages.",
      },
    ],
  },
  {
    lessonId: "sqs_sns_lesson_2",
    title: "SQS Standard vs FIFO & Visibility Timeout",
    service: "sqs_sns",
    roles: ["software_development_engineer", "solutions_architect"],
    durationSeconds: 210,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["DVA-C02", "SAA-C03"],
    prerequisiteLessons: ["sqs_sns_lesson_1"],
    sourceUrl: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html",
    content: [
      {
        type: "text",
        text: "SQS Standard queues offer nearly unlimited throughput with at-least-once delivery. SQS FIFO (.fifo) queues guarantee strict ordering and exactly-once processing. Visibility Timeout hides a message from other consumers while one worker processes it.",
      },
      {
        type: "quiz",
        question: "A worker takes 45 seconds to process a job, but SQS Visibility Timeout is 30 seconds. What happens?",
        options: [
          "The message becomes visible again and may be processed twice",
          "SQS automatically deletes the message",
          "The queue switches to FIFO mode",
          "SNS sends an SMS alert",
        ],
        correctAnswer: "The message becomes visible again and may be processed twice",
        explanation: "Set Visibility Timeout higher than your max worker processing time (or extend it with ChangeMessageVisibility).",
      },
    ],
  },
  {
    lessonId: "sqs_sns_lesson_3",
    title: "SNS-to-SQS Fan-Out Architecture",
    service: "sqs_sns",
    roles: ["solutions_architect", "application_architect", "software_development_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["SAA-C03", "DVA-C02"],
    prerequisiteLessons: ["sqs_sns_lesson_2"],
    sourceUrl: "https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html",
    content: [
      {
        type: "architecture_builder",
        question: "Build the decoupled Order Fan-Out pipeline:",
        tokens: ["SQS Worker", "Order Service", "SNS Topic", "SQS Queue"],
        expectedTokens: ["Order Service", "SNS Topic", "SQS Queue", "SQS Worker"],
        explanation: "The Order Service publishes once to an SNS Topic, which fans out to independent SQS Queues drained by workers.",
      },
    ],
  },
];
