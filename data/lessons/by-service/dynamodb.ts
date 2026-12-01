import { Lesson } from "../../../types/lesson";

// DynamoDB Lessons - 50 lessons
// Total duration: 150 minutes (2.5 hours)

export const dynamodbLessons: Lesson[] = [
  {
    lessonId: "dynamodb_lesson_1",
    title: "What is Amazon DynamoDB?",
    service: "dynamodb",
    roles: ["software_development_engineer", "solutions_architect", "application_architect", "cloud_data_engineer", "cloud_administrator", "cloud_engineer", "cloud_devops_engineer"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    sourceUrl: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html",
    content: [
      {
        type: "text",
        text: "Amazon DynamoDB is a fully managed NoSQL database service that provides fast and predictable performance with seamless scalability. It's designed to handle massive amounts of data and traffic.",
      },
      {
        type: "quiz",
        question: "What type of database is DynamoDB?",
        options: ["NoSQL", "Relational", "Graph", "Time-series"],
        correctAnswer: "NoSQL",
        explanation: "DynamoDB is a serverless, single-digit-millisecond NoSQL key-value and document database.",
      },
    ],
  },
  {
    lessonId: "dynamodb_lesson_2",
    title: "Partition Keys, Sort Keys, and GSIs",
    service: "dynamodb",
    roles: ["software_development_engineer", "solutions_architect", "application_architect", "cloud_data_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 75,
    isAdventure: false,
    prerequisiteLessons: ["dynamodb_lesson_1"],
    content: [
      {
        type: "match_pairs",
        question: "Match each DynamoDB concept to its function:",
        pairs: [
          { left: "Partition Key", right: "Distributes items across storage partitions" },
          { left: "Sort Key", right: "Orders items with the same partition key" },
          { left: "GSI", right: "Enables queries on alternate attributes" },
        ],
        explanation: "Good partition key cardinality avoids hot partitions in DynamoDB.",
      },
    ],
  },
  {
    lessonId: "dynamodb_lesson_3",
    title: "Scanning & Listing DynamoDB Tables",
    service: "dynamodb",
    roles: ["software_development_engineer", "cloud_engineer", "cloud_devops_engineer"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 75,
    isAdventure: false,
    prerequisiteLessons: ["dynamodb_lesson_2"],
    content: [
      {
        type: "cli_builder",
        question: "Build the AWS CLI command to list all DynamoDB tables:",
        tokens: ["aws", "dynamodb", "list-tables", "describe-instances", "--region"],
        expectedTokens: ["aws", "dynamodb", "list-tables"],
        explanation: "aws dynamodb list-tables returns the table names in the configured region.",
      },
    ],
  },
];
