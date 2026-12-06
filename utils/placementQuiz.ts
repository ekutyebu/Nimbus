export interface PlacementQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "pq_1",
    topic: "Storage (Amazon S3)",
    question:
      "Which AWS service provides virtually unlimited object storage with 11 nines (99.999999999%) durability?",
    options: ["Amazon EBS", "Amazon S3", "Amazon EFS", "AWS Storage Gateway"],
    correctAnswer: "Amazon S3",
    explanation:
      "Amazon S3 stores objects across multiple Availability Zones for 99.999999999% durability.",
  },
  {
    id: "pq_2",
    topic: "Security (AWS IAM)",
    question: "What is the safest way for an EC2 instance to access an S3 bucket?",
    options: [
      "Store root keys in environment variables",
      "Attach an IAM Role to the EC2 instance",
      "Make the S3 bucket public-read",
      "Share an IAM User password",
    ],
    correctAnswer: "Attach an IAM Role to the EC2 instance",
    explanation:
      "IAM Roles provide temporary, auto-rotated STS credentials without embedding static keys.",
  },
  {
    id: "pq_3",
    topic: "Compute (AWS Lambda)",
    question:
      "Which compute option runs your code in response to events without provisioning or managing servers?",
    options: ["Amazon EC2", "AWS Lambda", "Amazon Lightsail", "AWS Batch EC2"],
    correctAnswer: "AWS Lambda",
    explanation:
      "AWS Lambda is event-driven serverless compute where you pay only for execution duration.",
  },
  {
    id: "pq_4",
    topic: "Networking (Amazon VPC)",
    question:
      "Which VPC component acts as a stateful virtual firewall at the EC2 instance / ENI level?",
    options: ["Network ACL", "Route Table", "Security Group", "Internet Gateway"],
    correctAnswer: "Security Group",
    explanation:
      "Security Groups are stateful instance-level firewalls, whereas Network ACLs are stateless subnet firewalls.",
  },
  {
    id: "pq_5",
    topic: "Databases (RDS & DynamoDB)",
    question:
      "Which AWS database delivers single-digit millisecond latency at any scale for key-value and document workloads?",
    options: ["Amazon RDS MySQL", "Amazon Redshift", "Amazon DynamoDB", "Amazon Athena"],
    correctAnswer: "Amazon DynamoDB",
    explanation:
      "Amazon DynamoDB is a fully managed NoSQL key-value/document database built for predictable single-digit millisecond performance.",
  },
];

export const getPlacementTier = (correctCount: number) => {
  if (correctCount >= 5) return { label: "AWS Architect", xpBonus: 125, gemsBonus: 75 };
  if (correctCount >= 3) return { label: "Solutions Builder", xpBonus: 75, gemsBonus: 50 };
  if (correctCount >= 1) return { label: "Cloud Practitioner", xpBonus: 50, gemsBonus: 35 };
  return { label: "Cloud Explorer", xpBonus: 25, gemsBonus: 25 };
};
