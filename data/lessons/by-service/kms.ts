import { Lesson } from "../../../types/lesson";

export const kmsLessons: Lesson[] = [
  {
    lessonId: "kms_lesson_1",
    title: "AWS KMS Keys & Envelope Encryption",
    service: "kms",
    roles: ["cloud_security_engineer", "devsecops_engineer", "solutions_architect"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    examDomains: ["CLF-C02", "SAA-C03"],
    sourceUrl: "https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html",
    content: [
      {
        type: "text",
        text: "AWS Key Management Service (KMS) manages cryptographic keys. Because KMS encrypts up to 4 KB directly, services like S3 and EBS use Envelope Encryption: a Data Encryption Key (DEK) encrypts the data, and KMS encrypts the DEK.",
      },
      {
        type: "quiz",
        question: "Why does AWS KMS use Envelope Encryption for large S3 objects?",
        options: [
          "Encrypts data locally with a fast Data Key while KMS protects the Data Key",
          "KMS cannot encrypt objects smaller than 4 KB",
          "Envelope Encryption disables TLS",
          "It avoids IAM policies",
        ],
        correctAnswer: "Encrypts data locally with a fast Data Key while KMS protects the Data Key",
        explanation: "Envelope encryption avoids sending gigabytes of data over the network to KMS while keeping master keys inside FIPS-validated HSMs.",
      },
    ],
  },
  {
    lessonId: "kms_lesson_2",
    title: "IAM & KMS Key Policy Bug-Hunt",
    service: "kms",
    roles: ["cloud_security_engineer", "cloud_security_architect", "devsecops_engineer"],
    durationSeconds: 210,
    difficulty: "hard",
    xpReward: 80,
    isAdventure: false,
    examDomains: ["SAA-C03", "DVA-C02"],
    prerequisiteLessons: ["kms_lesson_1"],
    sourceUrl: "https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html",
    content: [
      {
        type: "iam_bug_hunt",
        code: `{
  "Effect": "Allow",
  "Principal": { "AWS": "*" },
  "Action": "kms:*",
  "Resource": "*"
}`,
        question: "Spot the critical security flaw in this KMS Key Policy:",
        options: [
          "Principal '*' with 'kms:*' lets any AWS account use/manage the key",
          "Action 'kms:*' is invalid JSON syntax",
          "Resource '*' must be an S3 bucket ARN",
          "Effect 'Allow' is not supported in KMS",
        ],
        correctAnswer: "Principal '*' with 'kms:*' lets any AWS account use/manage the key",
        explanation: "Always scope KMS Key Policy Principals to your AWS account root or specific IAM Roles, never '*'.",
      },
    ],
  },
  {
    lessonId: "kms_lesson_3",
    title: "Automatic KMS Key Rotation",
    service: "kms",
    roles: ["cloud_security_engineer", "cloud_administrator", "solutions_architect"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 60,
    isAdventure: false,
    examDomains: ["SOA-C02", "SAA-C03"],
    prerequisiteLessons: ["kms_lesson_2"],
    sourceUrl: "https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html",
    content: [
      {
        type: "cli_builder",
        question: "Build the AWS CLI command to enable automatic annual KMS key rotation:",
        tokens: ["aws", "kms", "enable-key-rotation", "--key-id", "alias/nimbus-key"],
        expectedTokens: ["aws", "kms", "enable-key-rotation", "--key-id", "alias/nimbus-key"],
        explanation: "Customer-managed symmetric KMS keys support automatic annual rotation while retaining old backing keys to decrypt existing ciphertext.",
      },
    ],
  },
];
