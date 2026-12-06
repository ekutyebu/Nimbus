import { Lesson } from "../../../types/lesson";

export const apigatewayLessons: Lesson[] = [
  {
    lessonId: "apigw_lesson_1",
    title: "REST vs HTTP vs WebSocket APIs",
    service: "apigateway",
    roles: ["software_development_engineer", "solutions_architect", "application_architect"],
    durationSeconds: 180,
    difficulty: "easy",
    xpReward: 50,
    isAdventure: false,
    examDomains: ["DVA-C02", "SAA-C03"],
    sourceUrl: "https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html",
    content: [
      {
        type: "text",
        text: "Amazon API Gateway offers HTTP APIs (lowest latency and up to 70% cheaper for JWT/OIDC proxy workloads), REST APIs (full API keys, usage plans, request validation, caching), and WebSocket APIs for real-time bidirectional chat/dashboards.",
      },
      {
        type: "quiz",
        question: "Which API Gateway type is best for a low-cost serverless Lambda proxy using JWT authorization?",
        options: ["HTTP API", "REST API with Usage Plans", "WebSocket API", "PrivateLink NLB"],
        correctAnswer: "HTTP API",
        explanation: "HTTP APIs provide native OIDC/JWT auth and lower latency/cost when advanced REST features like API caching or usage plans aren't needed.",
      },
    ],
  },
  {
    lessonId: "apigw_lesson_2",
    title: "API Gateway Throttling & Caching",
    service: "apigateway",
    roles: ["software_development_engineer", "cloud_devops_engineer", "solutions_architect"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 60,
    isAdventure: false,
    examDomains: ["DVA-C02", "SOA-C02"],
    prerequisiteLessons: ["apigw_lesson_1"],
    sourceUrl: "https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html",
    content: [
      {
        type: "text",
        text: "API Gateway uses a token-bucket algorithm for rate and burst throttling, and can cache REST API stage responses to protect downstream Lambda or DynamoDB backends.",
      },
      {
        type: "quiz",
        question: "What HTTP status code does API Gateway return when a client exceeds stage throttling limits?",
        options: ["403 Forbidden", "429 Too Many Requests", "502 Bad Gateway", "504 Gateway Timeout"],
        correctAnswer: "429 Too Many Requests",
        explanation: "Throttled API Gateway requests fail fast with HTTP 429 Too Many Requests.",
      },
    ],
  },
  {
    lessonId: "apigw_lesson_3",
    title: "Serverless API Request Pipeline",
    service: "apigateway",
    roles: ["software_development_engineer", "solutions_architect"],
    durationSeconds: 180,
    difficulty: "medium",
    xpReward: 65,
    isAdventure: false,
    examDomains: ["DVA-C02", "SAA-C03"],
    prerequisiteLessons: ["apigw_lesson_2"],
    sourceUrl: "https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-integrate-with-lambda.html",
    content: [
      {
        type: "architecture_builder",
        question: "Order the serverless API request pipeline:",
        tokens: ["DynamoDB", "API Gateway", "Lambda", "Cognito JWT"],
        expectedTokens: ["Cognito JWT", "API Gateway", "Lambda", "DynamoDB"],
        explanation: "Clients authenticate with Cognito to obtain a JWT, call API Gateway, trigger Lambda business logic, and persist state in DynamoDB.",
      },
    ],
  },
];
