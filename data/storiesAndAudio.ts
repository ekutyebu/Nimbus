export type ScenarioMode = "story" | "audio" | "roleplay";

export interface ScenarioQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ScenarioTurn {
  id: string;
  speaker: string;
  avatar: string;
  text: string;
  question?: ScenarioQuestion;
}

export interface AwsScenario {
  id: string;
  mode: ScenarioMode;
  title: string;
  subtitle: string;
  serviceTag: string;
  durationMinutes: number;
  xpReward: number;
  gemsReward: number;
  accentColor: string;
  turns: ScenarioTurn[];
}

export const AWS_SCENARIOS: AwsScenario[] = [
  {
    id: "story_s3_leak",
    mode: "story",
    title: "The 3 AM S3 Bucket Alert",
    subtitle: "Interactive dialogue on locking down public S3 buckets",
    serviceTag: "Amazon S3",
    durationMinutes: 3,
    xpReward: 40,
    gemsReward: 20,
    accentColor: "#58CC02",
    turns: [
      {
        id: "t1",
        speaker: "Maya (SecOps)",
        avatar: "🛡️",
        text: "Hey, AWS Config just flagged our 'nimbus-customer-invoices' bucket as publicly readable!",
      },
      {
        id: "t2",
        speaker: "You (Cloud Eng)",
        avatar: "☁️",
        text: "Whoa, that should be private! Someone must have attached a permissive bucket policy or ACL.",
      },
      {
        id: "t3",
        speaker: "Maya (SecOps)",
        avatar: "🛡️",
        text: "What is the fastest, safest account-level guardrail we should enable first so no public ACL or policy can ever expose it?",
        question: {
          prompt: "Choose the best S3 guardrail to block all public access:",
          options: [
            "Enable S3 Block Public Access (all 4 settings)",
            "Rename the S3 bucket to a random UUID",
            "Switch storage class to S3 Glacier Deep Archive",
          ],
          correctIndex: 0,
          explanation:
            "S3 Block Public Access overrides both bucket policies and ACLs to prevent public exposure.",
        },
      },
      {
        id: "t4",
        speaker: "You (Cloud Eng)",
        avatar: "☁️",
        text: "Done! S3 Block Public Access is enabled, and I verified IAM Access Analyzer shows zero external findings.",
      },
      {
        id: "t5",
        speaker: "Maya (SecOps)",
        avatar: "🛡️",
        text: "Nice save! Let's also enable S3 Server Access Logging or CloudTrail data events for auditability.",
      },
    ],
  },
  {
    id: "story_lambda_coldstart",
    mode: "story",
    title: "Lambda Cold Start Mystery",
    subtitle: "Debugging P99 latency spikes in serverless APIs",
    serviceTag: "AWS Lambda",
    durationMinutes: 3,
    xpReward: 45,
    gemsReward: 20,
    accentColor: "#FF9900",
    turns: [
      {
        id: "l1",
        speaker: "Leo (Backend Lead)",
        avatar: "⚡",
        text: "Our checkout Lambda normally runs in 45 ms, but every morning at 9 AM the first few requests take 2.8 seconds!",
      },
      {
        id: "l2",
        speaker: "You (Cloud Eng)",
        avatar: "☁️",
        text: "That classic pattern is a Lambda cold start—initializing the runtime and SDK dependencies before the handler runs.",
      },
      {
        id: "l3",
        speaker: "Leo (Backend Lead)",
        avatar: "⚡",
        text: "We need sub-100ms latency even on the very first morning checkout. Which Lambda feature keeps execution environments pre-initialized?",
        question: {
          prompt: "Select the Lambda feature built to eliminate cold starts:",
          options: [
            "Increase function timeout to 15 minutes",
            "Configure Provisioned Concurrency",
            "Move the Lambda into an S3 bucket",
          ],
          correctIndex: 1,
          explanation:
            "Provisioned Concurrency keeps a requested number of execution environments initialized and ready to respond in double-digit milliseconds.",
        },
      },
      {
        id: "l4",
        speaker: "You (Cloud Eng)",
        avatar: "☁️",
        text: "I also trimmed our deployment package size and moved SDK client initialization outside the handler function.",
      },
    ],
  },
  {
    id: "audio_rds_multiaz",
    mode: "audio",
    title: "Cloud Radio: Multi-AZ vs Read Replicas",
    subtitle: "Spoken AWS architecture briefing with comprehension check",
    serviceTag: "Amazon RDS",
    durationMinutes: 2,
    xpReward: 35,
    gemsReward: 15,
    accentColor: "#1CB0F6",
    turns: [
      {
        id: "a1",
        speaker: "Nimbus Radio Host",
        avatar: "🎙️",
        text: "Welcome to AWS Cloud Radio! Today we are comparing Amazon RDS Multi-AZ deployments with RDS Read Replicas.",
      },
      {
        id: "a2",
        speaker: "Nimbus Radio Host",
        avatar: "🎙️",
        text: "Multi-AZ uses synchronous replication to a standby instance in another Availability Zone purely for high availability and automatic failover.",
      },
      {
        id: "a3",
        speaker: "Nimbus Radio Host",
        avatar: "🎙️",
        text: "Read Replicas, by contrast, use asynchronous replication so your analytics or reporting traffic can scale reads without overloading the primary database.",
        question: {
          prompt: "Which RDS option provides automatic failover for high availability?",
          options: [
            "RDS Read Replica",
            "RDS Multi-AZ Deployment",
            "RDS Snapshot Export to S3",
          ],
          correctIndex: 1,
          explanation:
            "RDS Multi-AZ synchronously replicates to a standby and automatically fails over DNS to it during an outage or maintenance.",
        },
      },
    ],
  },
  {
    id: "audio_iam_sts",
    mode: "audio",
    title: "Cloud Radio: Zero-Trust IAM & STS",
    subtitle: "Why temporary credentials beat long-lived access keys",
    serviceTag: "AWS IAM",
    durationMinutes: 2,
    xpReward: 35,
    gemsReward: 15,
    accentColor: "#CE82FF",
    turns: [
      {
        id: "i1",
        speaker: "Nimbus Radio Host",
        avatar: "🎙️",
        text: "In modern AWS security, long-lived IAM user access keys are a top risk if accidentally committed to source control.",
      },
      {
        id: "i2",
        speaker: "Nimbus Radio Host",
        avatar: "🎙️",
        text: "Instead, EC2 instances, ECS tasks, and Lambda functions should assume IAM Roles via AWS Security Token Service (STS) for short-lived, auto-rotated credentials.",
        question: {
          prompt: "How should an EC2 application securely access an S3 bucket?",
          options: [
            "Attach an IAM Role via an EC2 Instance Profile",
            "Hardcode root account access keys in .env",
            "Make the S3 bucket public-read",
          ],
          correctIndex: 0,
          explanation:
            "IAM Roles attached via an Instance Profile deliver temporary STS credentials through the instance metadata service.",
        },
      },
    ],
  },
  {
    id: "roleplay_dynamodb_throttle",
    mode: "roleplay",
    title: "SEV-1 Pager: DynamoDB Throttling",
    subtitle: "On-call incident response for ProvisionedThroughputExceeded",
    serviceTag: "DynamoDB",
    durationMinutes: 3,
    xpReward: 50,
    gemsReward: 25,
    accentColor: "#FF4B4B",
    turns: [
      {
        id: "r1",
        speaker: "PagerDuty Alert",
        avatar: "🚨",
        text: "SEV-1 TRIGGERED: Orders API returning HTTP 500. CloudWatch shows DynamoDB ProvisionedThroughputExceededException spiking!",
      },
      {
        id: "r2",
        speaker: "Incident Commander",
        avatar: "📟",
        text: "Traffic jumped 10x during a flash sale. What is your immediate mitigation to stop write throttling?",
        question: {
          prompt: "Pick the fastest mitigation for unexpected DynamoDB traffic spikes:",
          options: [
            "Switch table capacity mode to On-Demand (or raise provisioned WCU)",
            "Delete the DynamoDB table and recreate it",
            "Add an S3 Lifecycle rule",
          ],
          correctIndex: 0,
          explanation:
            "Switching to DynamoDB On-Demand capacity immediately accommodates unpredictable traffic spikes without manual shard management.",
        },
      },
      {
        id: "r3",
        speaker: "Incident Commander",
        avatar: "📟",
        text: "Throttling dropped to zero! Post-incident review: we noticed 80% of reads hit a single popular product_id. What prevents hot-key read bottlenecks?",
        question: {
          prompt: "Which service adds an in-memory microsecond cache in front of DynamoDB?",
          options: [
            "Amazon DynamoDB Accelerator (DAX)",
            "AWS Glue DataBrew",
            "Amazon Route 53",
          ],
          correctIndex: 0,
          explanation:
            "DAX is an in-memory, API-compatible cache for DynamoDB that absorbs heavy read traffic on hot keys.",
        },
      },
      {
        id: "r4",
        speaker: "PagerDuty Alert",
        avatar: "✅",
        text: "SEV-1 RESOLVED: Orders API latency is back under 20 ms. Great incident handling!",
      },
    ],
  },
  {
    id: "roleplay_alb_502",
    mode: "roleplay",
    title: "SEV-1 Pager: ALB 502 Bad Gateway",
    subtitle: "Diagnose failing target health checks after a deploy",
    serviceTag: "ELB / EC2",
    durationMinutes: 3,
    xpReward: 50,
    gemsReward: 25,
    accentColor: "#FF4B4B",
    turns: [
      {
        id: "b1",
        speaker: "PagerDuty Alert",
        avatar: "🚨",
        text: "SEV-1 TRIGGERED: Application Load Balancer returning 502 Bad Gateway to 100% of users right after a security group update.",
      },
      {
        id: "b2",
        speaker: "Incident Commander",
        avatar: "📟",
        text: "You open the EC2 Console → Target Groups and see all targets marked 'Unhealthy'. What should you check first?",
        question: {
          prompt: "What most commonly causes all ALB targets to fail health checks after a SG change?",
          options: [
            "Target Security Group is missing inbound traffic from the ALB Security Group",
            "Route 53 TTL is set to 300 seconds",
            "CloudFront cache invalidation is pending",
          ],
          correctIndex: 0,
          explanation:
            "If the backend EC2/ECS Security Group blocks inbound traffic on the health-check port from the ALB Security Group, every target becomes unhealthy.",
        },
      },
      {
        id: "b3",
        speaker: "PagerDuty Alert",
        avatar: "✅",
        text: "Target group health checks turned green within 30 seconds! Incident resolved.",
      },
    ],
  },
];

export const getScenarioById = (id: string): AwsScenario | undefined =>
  AWS_SCENARIOS.find((s) => s.id === id);

export const getScenariosByMode = (mode: ScenarioMode): AwsScenario[] =>
  AWS_SCENARIOS.filter((s) => s.mode === mode);
