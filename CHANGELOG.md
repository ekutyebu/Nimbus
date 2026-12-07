# Changelog

All notable changes to **Nimbus** are documented in this file.

## [Unreleased] - Exact Duolingo Path Design Parity (`feat/duo-exact-path-design`)

### Added
- `components/PathArtworks.tsx`: Added multi-layer SVG artworks for Duolingo's 3D Treasure Chest (`TreasureChest3D`), segmented active-node arc ring (`ActiveNodeArcRing`), spiral notebook guidebook icon (`GuidebookNotebookIcon`), and 5 themed ground-shadow side character illustrations (`UnitCharacterArt`, full-color when active and grayscale when locked).

### Changed
- `components/TopResourceBar.tsx` & `navigation/MainApp.tsx`: Added Duolingo's 4-item compact Home top bar (Avatar circle + Path Flag & decimal Mastery Score + Streak Flame + Hearts) and sky-blue active tab highlight (`#EBF7FF` / `#84D8FF`).
- `screens/DashboardScreen.tsx`: Added pinned Sticky Unit Header Banner while scrolling, top-left floating `{streakDays} days` Streak Card, and smart `↓`/`↑` floating scroll-to-active button.
- `components/LearningPathMap.tsx`: Upgraded path nodes to two-layer 3D extruded oval discs (`DiscButton3D` with bottom 3D base, top glossy highlight crescent, and tactile press-down animation), smooth SVG segmented progress ring, 3D Treasure Chest, and multi-color/grayscale SVG side characters with 3 mastery stars.

## [Unreleased] - Duolingo Walkthrough Phase 4: AWS Mastery Score & Guidebook (`feat/duo-score-and-guidebook`)

### Added
- `utils/masteryScore.ts` & `utils/__tests__/masteryScore.test.ts`: Added `computeAwsMasteryScore` (0–100) and `getMasteryLevelLabel` (`Beginner`, `Builder`, `Practitioner`, `Architect`).

### Changed
- `components/TopResourceBar.tsx` & `screens/DashboardScreen.tsx`: Added compact **AWS Mastery Score** pill inside the top path selector.
- `screens/ChangeLearningPathScreen.tsx`: Added an **AWS Mastery Score** progress card in the learning path switcher.
- `components/UnitGuidebookModal.tsx`: Added a unit-level **`EXAM TIP`** card and tap-to-speak TTS audio buttons (`speakText`/`stopSpeech`) for Exam Tips, Key AWS Concepts, and AWS CLI commands.

## [Unreleased] - Duolingo Walkthrough Phase 3: Leagues, Quests & Profile Parity (`feat/duo-leagues-quests-profile`)

### Changed
- `screens/LeaderBoardScreen.tsx`: Upgraded League Tier strip into a scrollable Shield Carousel with `shield` icons.
- `components/FriendQuestCard.tsx` & `screens/QuestsScreen.tsx`: Added **`🎁 Gift 💎20`** button beside `Nudge Partner` on Friend Quests and switched Monthly Challenge to **Quest Points (`0/35 QP`)**.
- `screens/ProfileScreen.tsx`: Added Duolingo-style **Friend Streaks (`+` slots)** row and **Achievements** horizontal preview strip linking to `Badges`.

## [Unreleased] - Duolingo Walkthrough Phase 2: Lesson Player Juice & 3-Stage Overlay (`feat/duo-lesson-juice`)

### Added
- `components/LessonFeedbackSheet.tsx`: Added **`EXPLAIN MY ANSWER`** button on correct answers to inspect AWS explanations inline.
- `screens/LessonPlayerScreen.tsx`: Added 2x XP Booster splash on lesson start, **`HARD EXERCISE • +4 XP`** badge, Normal + Slow (`🐢`) TTS audio buttons on prompts, and lesson elapsed timer.
- `components/LessonCompleteOverlay.tsx`: Added `TIME` stat card in Stage 1 and Stage 3 **"Prove you're a legend!" (`START +80 XP`)** challenge prompt.

## [Unreleased] - Duolingo Walkthrough Phase 1: Path, Streak Calendar & 5-Tab Navigation (`feat/duo-path-and-streak-modal`)

### Added
- `components/StreakCalendarModal.tsx`: Interactive Duolingo-style Streak Calendar modal (`PERSONAL` / `FRIENDS` tabs, monthly streak calendar, Freeze status, Streak Goal bar, and Streak Society card) opened by tapping the 🔥 streak counter in `TopResourceBar`.

### Changed
- `components/TopResourceBar.tsx` & `screens/DashboardScreen.tsx`: Removed the top-bar notification bell so all notifications and activity updates live in the **Feed** tab; added a floating scroll-to-top/active button on the Home path.
- `components/LearningPathMap.tsx`: Added **`JUMP HERE?`** (`>>`) test-out nodes on locked future units and a Gold **`LEGENDARY +80 XP`** option on completed lesson popovers.
- `navigation/MainApp.tsx`: Streamlined the mobile bottom tab bar to 5 clean tabs (`Learn`, `Quests`, `Leagues`, `Feed` with heart icon, and `More` popup menu housing Practice Hub, Profile, AWS Stories & Radio, and Super Nimbus).

## [Unreleased] - AWS Lambda Backend Support & Deploy Guide (`feat/aws-lambda-backend`)

### Added
- `backend/combined_app.py` & `backend/requirements.txt`: Added `mangum>=0.19.0` and `handler = Mangum(app, lifespan="on")` so the combined FastAPI backend runs on AWS Lambda + Lambda Function URL ($0 Always Free tier).
- `docs/AWS_LAMBDA_DEPLOY_GUIDE.md`: Added step-by-step architecture and deployment guide for AWS Lambda + DynamoDB in `eu-north-1`.

### Changed
- `backend/shared/dynamodb.py`: Updated `get_dynamodb_resource()` to omit static `"local"` keys when running on AWS without a custom endpoint URL so `boto3` automatically uses the Lambda IAM Execution Role.

## [Unreleased] - CI/CD Security Gate & Automatic EAS OTA Updates (`feat/cicd-security-and-ota`)

### Added
- `.github/workflows/ci.yml`: Added `security-checks` job (AWS/private key secret scan, `npm audit --omit=dev --audit-level=critical`, and Python `bandit` SAST) plus `cd-ota-update` (automatic `eas update` to `production` on `master` after all tests & security checks pass) and `cd-android-preview-build` (manual shareable APK build).
- `backend/content_sync/aws_docs_sync.py` & `backend/requirements.txt`: Switched RSS XML parsing from `xml.etree.ElementTree` to `defusedxml.ElementTree` to eliminate XXE/XML entity attacks (`Bandit B314`).

### Changed
- `eas.json`: Configured `development`, `preview` (shareable Android APK), and `production` EAS Update channels.

## [Unreleased] - Online Cloud Backend, Auto-Sync Queue & Real Data Only (`feat/online-sync-and-real-data`)

### Added
- `backend/combined_app.py`: Single combined FastAPI entrypoint mounting `/auth`, `/users`, `/content`, `/gamification`, and `/notifications` with automatic DynamoDB table initialization for free single-service cloud hosting (Render/Koyeb).
- `services/syncQueue.ts` & `services/__tests__/syncQueue.test.ts`: Added persistent offline-to-online sync queue with `user_patch` coalescing and automatic flush on network reconnect / app foreground.

### Changed
- `backend/user_service/main.py`: Expanded `UpdateUserRequest` to persist `xp`, `gems`, `dailyXP`, `level`, `streakDays`, `boosters`, `badges`, `soundEnabled`, and `lastHeartLostAt`.
- `services/api.ts`, `contexts/UserContext.tsx`, & `contexts/SocialContext.tsx`: Wired auto-sync queue, remote profile refresh on reconnect/foreground, and remote friends sync.
- `contexts/LeaderboardContext.tsx` & `screens/QuestsScreen.tsx`: Removed `getMockLeaderboardData` and hardcoded Friend Quest bot fallback so the app uses real database data only.

## [Unreleased] - Practice Hub UI Grid & Smart Review Hero (`fix/practice-hub-ui`)

### Fixed
- `screens/LessonsListScreen.tsx`: Fixed Practice Hub card squishing by replacing the single-row `flex: 1` layout with a full-width **Smart Review** hero card and a responsive 2-column (3-column on wide screens) wrapped grid of horizontal practice mode cards.

## [Unreleased] - Multi-Tier Achievement Badges & AWS Placement Quiz (`feat/duolingo-badges-and-onboarding`)

### Added
- `utils/achievementTiers.ts` & `utils/__tests__/achievementTiers.test.ts`: Added 5 multi-tier upgradeable achievements (`Wildfire`, `Cloud Sage`, `AWS Scholar`, `Gem Collector`, `Cloud Architect`) progressing from **Bronze → Silver → Gold → Emerald → Obsidian**.
- `screens/PlacementQuizScreen.tsx`: Added a 5-question AWS Placement Quiz during onboarding that calibrates starting tier and awards bonus XP and Gems.

### Changed
- `screens/BadgesScreen.tsx`: Added the Tiered Achievements progress section with star ratings, tier pills, and next-tier progress bars above the milestone badges list.
- `screens/CreateProfileStep2Screen.tsx`, `navigation/types.ts`, & `navigation/index.tsx`: Registered `PlacementQuiz` and added the placement quiz launch option on the final onboarding step.

## [Unreleased] - AWS Curriculum Expansion & Birdbrain Spaced Repetition (`feat/aws-curriculum-and-birdbrain`)

### Added
- `data/lessons/by-service/{rds,route53,apigateway,sqs_sns,ecs_eks,kms,cloudwatch,iac}.ts`: Added 24 new AWS lessons across 8 core services with `examDomains` tags (`CLF-C02`, `SAA-C03`, `DVA-C02`, `SOA-C02`) and official AWS docs links.
- `types/lesson.ts` & `screens/LessonPlayerScreen.tsx`: Added `iam_bug_hunt` (JSON policy security flaw detection) and `architecture_builder` (ordered request-flow assembly) interactive exercise types.
- `utils/birdbrain.ts` & `utils/__tests__/birdbrain.test.ts`: Added SM-2-inspired adaptive spaced repetition scheduler ("AWS Birdbrain") integrated into `LessonContext` and Practice Hub's **Smart Review** card.

### Changed
- `data/lessons/index.ts` & `screens/SelectServiceScreen.tsx`: Registered all 8 new AWS service tracks.
- `data/__tests__/contentIntegrity.test.ts`: Added validation for `iam_bug_hunt` and `architecture_builder` steps across all lessons.

## [Unreleased] - Duolingo Stories, Cloud Radio TTS & SEV-1 Roleplay (`feat/duolingo-stories-and-audio-scenarios`)

### Added
- `data/storiesAndAudio.ts`: Added 6 interactive AWS Stories, Cloud Radio TTS briefings, and SEV-1 Incident-Response Roleplay scenarios with inline comprehension checks.
- `utils/speechUtils.ts`: Added `expo-speech` + Web Speech API TTS wrapper with speed control (`1.0x`/`1.25x`) and safe fallback.
- `screens/StoryAudioScreen.tsx`: Built interactive Duolingo Stories/Radio/Roleplay player with chat-bubble progression, TTS playback controls, inline questions, and XP/Gems rewards.

### Changed
- `navigation/types.ts` & `navigation/index.tsx`: Registered the `StoryAudio` stack route.
- `screens/LessonsListScreen.tsx`: Added AWS Stories, Cloud Radio, and SEV-1 Pager quick-launch cards to Practice Hub.

## [Unreleased] - Duolingo Gems Economy & Weekly Friend Quests (`feat/duolingo-gems-and-friend-quests`)

### Added
- `contexts/UserContext.tsx` & `contexts/LessonContext.tsx`: Separated `gems` currency from `xp` (with `addGems`, `spendGems`, and `calculateLessonGems` awarding Gems on lesson completion).
- `components/FriendQuestCard.tsx`: Added weekly Duolingo-style Friend Quest card with squad progress bar, partner nudge action, and +50 Gems & 2x XP claimable reward.

### Changed
- `components/TopResourceBar.tsx` & all tab screens: Added live `gems` (💎) counter alongside streak, XP, and hearts.
- `components/LessonCompleteOverlay.tsx` & `screens/LessonPlayerScreen.tsx`: Added `+Gems` earned stat card to Stage 1 completion summary.
- `screens/QuestsScreen.tsx`: Switched AWS Shop purchases (Streak Freeze, Double XP Booster, Heart Refill) from XP to Gems, added Gem rewards to Daily Quest chests, and integrated `FriendQuestCard`.

## [Unreleased] - Duolingo 2-Stage Lesson Complete & Streak Extended (`feat/duolingo-celebration-stage-2`)

### Added
- `components/LessonCompleteOverlay.tsx`: Added 2-stage Duolingo post-lesson celebration modal featuring celebrating `NimbusMascot`, `ConfettiBurst`, Total XP / Accuracy % / Max Combo breakdown cards, and a Streak Extended flame screen with 7-day checkmarks and equipped Streak Freeze badge.

### Changed
- `screens/LessonPlayerScreen.tsx`: Tracked `maxCombo` and `finalAccuracy` and replaced the basic completion modal with `LessonCompleteOverlay`.

## [Unreleased] - Duolingo Mascot Moods & Confetti Effects (`feat/duolingo-animations-and-confetti`)

### Added
- `components/ConfettiBurst.tsx`: Added particle confetti burst animation triggered on lesson completion and 2x+ combo streaks.

### Changed
- `components/NimbusMascot.tsx`: Added animated mood states (`idle`, `happy`, `sad`, `celebrating`, `thinking`) with spring bounce, head-shake, and expressive eyes/mouth.
- `screens/LessonPlayerScreen.tsx`: Wired `NimbusMascot` mood states and `ConfettiBurst` into question feedback and lesson completion.

## [Unreleased] - Duolingo Lesson & Unit Styling (`feat/duolingo-lesson-and-unit-style`)

### Changed
- `components/LearningPathMap.tsx`: Added labeled `GUIDEBOOK` pill button on Unit Banners, `UNIT X` horizontal dividers between units, mini-step progress dots under each node, and Duolingo's tap-to-open Start/Practice XP popover bubble (`START +XX XP`) before launching a lesson.
- `screens/LessonPlayerScreen.tsx`: Added Light/Dark AWS theme support, `NimbusMascot` speech-bubble question prompt, numbered 3D Duolingo answer tiles (`1..4`), `X IN A ROW!` combo streak pill, and centered `maxWidth: 700` desktop layout.

## [Unreleased] - Real Mobile + Web Duolingo Audio (`fix/real-duolingo-audio-and-celebration`)

### Added
- `assets/sounds/correct.wav`, `wrong.wav`, `complete.wav`: Added Duolingo-style multi-note chimes for correct answers, wrong answers, and lesson completion.

### Changed
- `package.json` & `app.json`: Replaced deprecated `expo-av` with Expo SDK 58 `expo-audio` for native iOS/Android audio playback.
- `utils/soundUtils.ts`: Upgraded `playFeedbackSound` to play native WAV assets via `expo-audio` on mobile (with rising combo pitch) and a resumed singleton `AudioContext` multi-note chime on web.

## [Unreleased] - Duolingo Combo Audio & Daily Goal Picker (`feat/duolingo-sounds-and-onboarding-polish`)

### Changed
- `utils/soundUtils.ts` & `screens/LessonPlayerScreen.tsx`: Added rising pitch chimes for consecutive correct combos and a 3-note victory arpeggio on lesson completion.
- `screens/CreateProfileStep2Screen.tsx`: Added Duolingo-style 4-tier Daily Goal picker (`Casual`, `Regular`, `Serious`, `Intense`) and fixed onboarding completion navigation target to `Learn`.

## [Unreleased] - Duolingo Heart Regen Timer & Mistakes Drill (`feat/duolingo-hearts-timer-and-mistakes-drill`)

### Added
- `utils/heartRegen.ts`: Added 5-minute automatic heart regeneration calculation (`computeHeartRegen`) and `MM:SS` countdown formatter (`formatCountdown`).

### Changed
- `contexts/UserContext.tsx`: Added `lastHeartLostAt` tracking and automatic 30-second heart regeneration check when `hearts < 5`.
- `components/TopResourceBar.tsx`: Added optional `nextHeartInSeconds` countdown pill next to `HeartsDisplay` when hearts are below 5.
- `screens/LessonPlayerScreen.tsx`: Added `MISTAKES DRILL • +1 ❤️ PER FIX` pill in practice mode and live heart refill countdown inside the Out of Hearts modal.

## [Unreleased] - Duolingo Unit Guidebook & Section Switcher (`feat/duolingo-path-popovers-and-guidebook`)

### Added
- `components/UnitGuidebookModal.tsx`: Added Duolingo-style Unit Guidebook modal displaying unit lesson takeaways, AWS CLI snippets, quick-jump buttons, and official AWS Docs links.

### Changed
- `components/LearningPathMap.tsx`: Wired `UnitGuidebookModal` to the Unit Banner guidebook button and added a horizontal Section/Unit switcher pill bar when multiple units exist.

## [Unreleased] - Duolingo Web Sidebar (`feat/duolingo-web-sidebar-and-rail`)

### Added
- `components/WebSidebar.tsx`: Added Duolingo-style left vertical sidebar for desktop/wide web (`>= 900px`, compact icon rail at `900-1159px`, full labeled sidebar at `>= 1160px`) with Duolingo icon colors, AWS Orange active highlight, and Light/Dark mode toggle.

### Changed
- `navigation/MainApp.tsx`: Switched to responsive left sidebar on wide screens (`>= 900px`) while keeping the 7-tab Duolingo bottom bar on mobile (`< 900px`).

## [Unreleased] - Duolingo Bottom Tabs: Feed & Subscription (`feat/duolingo-bottom-tabs-feed-sub`)

### Added
- `screens/FeedScreen.tsx`: Added Duolingo-style Feed tab with `TopResourceBar`, AWS learner milestone cards, and interactive Celebrate reactions.
- `screens/SubscriptionScreen.tsx`: Added Duolingo Super-style Subscription tab (`Nimbus Super — Coming Soon`) with `TopResourceBar`, `NimbusMascot`, upcoming perks, and early-access toggle.

### Changed
- `navigation/MainApp.tsx`: Updated bottom tab bar to match Duolingo's 7-tab icon layout (`Learn`, `Practice`, `Leagues`, `Quests`, `Feed`, `Profile`, `Subscription`) with active rounded pill borders and Duolingo-matching icons.

## [Unreleased] - Profile Tab Duolingo Upgrade (`feat/tab-profile-duolingo`)

### Changed
- `screens/ProfileScreen.tsx`: Upgraded Profile tab with `TopResourceBar`, Duolingo-style avatar hero banner & AWS Role/Cert showcase pill, 7-day Weekly Streak Calendar, Suggested AWS Study Partners strip, and responsive Web/Mobile Light & Dark AWS styling while preserving all avatar editing and stats behavior.

## [Unreleased] - Leagues Tab Duolingo Upgrade (`feat/tab-leagues-duolingo`)

### Changed
- `screens/LeaderBoardScreen.tsx`: Upgraded Leagues tab with `TopResourceBar`, 5-tier League strip (Bronze through Obsidian) with weekly countdown timer, Top-3 podium, Promotion/Demotion zone dividers, and responsive Web/Mobile Light & Dark AWS styling.

## [Unreleased] - Quests & AWS Shop Tab (`feat/tab-quests-and-shop`)

### Changed
- `screens/QuestsScreen.tsx`: Upgraded Quests tab with `TopResourceBar`, `Quests` / `AWS Shop` sub-tab switcher, Monthly AWS Cloud Builder Challenge banner, interactive Daily Quest reward chests (persisted daily), and a live Booster Shop (Streak Freeze, Double XP Booster, Heart Refill) backed by `UserContext`.

## [Unreleased] - Practice Tab Hub (`feat/tab-practice-hub`)

### Changed
- `screens/LessonsListScreen.tsx`: Upgraded Practice tab with `TopResourceBar`, quick-launch Practice Hub cards (Review Mistakes, Timed AWS Mock Exam, LocalStack Sandbox Lab), List/Path view toggle, and responsive Web/Mobile layout.

## [0.11.0] - Duolingo x AWS Home Redesign (`feat/duolingo-aws-home`)

### Added
- `components/NimbusMascot.tsx` & `components/__tests__/NimbusMascot.test.tsx`: Animated SVG Nimbus Cloud mascot with speech bubble.

### Changed
- `screens/DashboardScreen.tsx`: Redesigned Home for Mobile & Web with Duolingo sticky resource bar (Path selector, Streak, XP, Hearts, Bell), Hero Continue card with `NimbusMascot` & `START LESSON` 3D button, responsive 2-column Daily Quests & AWS Adventure/Mock Exam grid, and inline `LearningPathMap` preview.

## [0.10.0] - Phase 9 (`feat/localstack-adventures`)

### Added
- `docker-compose.yml` & `backend/shared/config.py`: Added `localstack` (`s3,dynamodb,iam,lambda` on port `4566`) and `NIMBUS_LOCALSTACK_ENDPOINT_URL`.
- `backend/gamification_service/adventure_verifier.py` & `main.py`: Added `POST /adventures/{adventure_id}/verify` to verify real AWS/LocalStack resources.
- `backend/tests/test_localstack_adventures.py`: Pytest suite verifying S3 bucket checks and adventure completion against `moto`/LocalStack.
- `services/api.ts` & `screens/AdventureScreen.tsx`: Added "Verify Resource in Sandbox" UI for live LocalStack adventure verification.
- `contexts/UserContext.tsx`, `contexts/LessonContext.tsx`, `screens/LessonPlayerScreen.tsx`: Fixed stale-state overwrite race condition so XP, level, `dailyXP`, and `streakDays` persist reliably on lesson completion.
- `screens/SettingsScreen.tsx`: Added live Database & Backend status row (`FastAPI + DynamoDB` vs `Offline (AsyncStorage)`).

## [0.9.0] - Phase 8 (`feat/leagues-audio-and-exams`)

### Added
- `utils/leagueUtils.ts` & `utils/__tests__/leagueUtils.test.ts`: 5-tier Weekly Leagues (Bronze → Silver → Gold → Sapphire → Obsidian).
- `screens/LeaderBoardScreen.tsx` & `backend/gamification_service/main.py`: Added Weekly League banner and `league` field on leaderboard entries.
- `utils/soundUtils.ts`, `contexts/UserContext.tsx`, `screens/SettingsScreen.tsx`, `screens/LessonPlayerScreen.tsx`: Added audio/haptic feedback helper and `Sound Effects` toggle in Settings.
- `screens/CertificationExamScreen.tsx`, `screens/CertificationPathScreen.tsx`, `navigation/`: Added timed AWS Certification Practice Exam simulator with domain-by-domain score breakdown.

## [0.8.0] - Phase 7 (`feat/spaced-repetition-practice`)

### Added
- `backend/gamification_service/main.py`: Added DynamoDB-backed spaced-repetition endpoints (`POST /mistakes/{user_id}`, `GET /mistakes/{user_id}`, `POST /mistakes/{user_id}/resolve`).
- `backend/tests/test_spaced_repetition.py`: Pytest suite for recording, counting, listing, and resolving mistakes + heart rewards.
- `contexts/LessonContext.tsx` & `services/api.ts`: Added persistent `mistakes` state, `recordMistake`, and `resolveMistake` (+1 Heart reward) with backend sync.
- `screens/DashboardScreen.tsx` & `screens/LessonPlayerScreen.tsx`: Added "Practice Mistakes" card on Dashboard and "Practice Mistakes (+1 Heart)" option in the Out-of-Hearts modal.
- `contexts/__tests__/LessonContext.mistakes.test.tsx`: Jest tests for spaced-repetition mistake tracking.

## [0.7.0] - Phase 6 (`feat/aws-docs-sync-and-citations`)

### Added
- `backend/content_sync/aws_docs_sync.py`: Official AWS Documentation (`github.com/awsdocs`) Markdown ingestion and AWS What's New RSS parser.
- `backend/content_service/main.py`: Added `POST /sync/aws-docs` and `GET /whats-new` endpoints plus `sourceUrl` / `lastVerifiedAt` fields.
- `backend/tests/test_content_sync.py`: Pytest coverage for AWS Docs Markdown parsing, RSS parsing, and sync endpoints.
- `components/LessonFeedbackSheet.tsx` & `screens/LessonPlayerScreen.tsx`: Added "Read Official AWS Docs" citation link when `sourceUrl` is present.
- `data/lessons/by-service/`: Added official `docs.aws.amazon.com` `sourceUrl` citations to core S3, IAM, EC2, VPC, and DynamoDB lessons.

## [0.6.0] - Phase 5 (`feat/content-and-production`)

### Added
- `components/ErrorBoundary.tsx` & `App.tsx`: Global React Error Boundary with recovery UI.
- `eas.json`: Production, preview, and development EAS Build profiles.
- `data/__tests__/contentIntegrity.test.ts`: Automated validation of all AWS lessons & adventures across all 11 services.
- Interactive `match_pairs`, `cli_builder`, and `explanation`-backed lessons in `iam.ts`, `ec2.ts`, `vpc.ts`, and `dynamodb.ts`.

### Changed
- `README.md`: Updated documentation for Expo SDK 58, FastAPI microservices, DynamoDB Local, and testing.

## [0.5.0] - Expo SDK 58 Upgrade (`chore/upgrade-expo-sdk-58`)

### Changed
- Upgraded `expo` to `^58.0.26` (`expo@58.1.0` / SDK 58) and aligned all 21 native/Expo packages (`react@19.3.0`, `react-native@0.88.1`, `react-native-reanimated@4.7.1`, `typescript@~6.0.3`, `jest@~30.5.2`) via `npx expo install --fix`.
- `tsconfig.json`, `App.tsx`, `types/lesson.ts`, `contexts/LeaderboardContext.tsx`, `screens/LessonScreen.tsx`, `services/__tests__/apiClient.test.ts`: Updated types for TypeScript 6.0 and React Native 0.88 compatibility.

## [0.4.0] - Phase 4 (`feat/api-integration`)

### Added
- `services/apiClient.ts`: Typed HTTP client for the FastAPI API Gateway (`EXPO_PUBLIC_API_URL`) with JWT Bearer injection, request timeouts, and offline fallback.
- `services/__tests__/apiClient.test.ts`: Unit tests for `apiClient` and offline-first `api.ts` fallbacks.
- `.env.example`: Documented `EXPO_PUBLIC_API_URL`.

### Changed
- `services/api.ts`: Replaced stub with real Gateway endpoints (`getLessons`, `syncLessonCompletion`, `syncUserProfile`, `fetchRemoteLeaderboard`, `fetchRemoteNotifications`) with automatic local fallback.
- `services/auth.ts`: Wired `signUp`, `verifyEmail`, and `login` to `auth-service` when `EXPO_PUBLIC_API_URL` is set, preserving local `AsyncStorage` mode when offline.
- `contexts/UserContext.tsx`, `contexts/LessonContext.tsx`, `contexts/LeaderboardContext.tsx`: Integrated background sync and live leaderboard fetching with offline-first persistence.

## [0.3.0] - Phase 3 (`feat/microservices-core`)

### Added
- `backend/shared/`: Shared Pydantic settings (`config.py`), DynamoDB table definitions & bootstrapper (`dynamodb.py`), and PBKDF2-HMAC-SHA256 + JWT security (`security.py`).
- `backend/auth_service/`: FastAPI authentication microservice (`signup`, `verify-email`, `resend-code`, `login`) with DynamoDB & Resend API support.
- `backend/user_service/`: FastAPI user profile & social graph microservice (`get`, `patch`, `follow`, `unfollow`, `friends`).
- `backend/content_service/`: FastAPI lessons & adventures microservice backed by DynamoDB (`service-index` GSI).
- `backend/gamification_service/`: FastAPI XP engine, streak, hearts refill, daily quests, and leaderboard microservice.
- `backend/notification_service/`: FastAPI notifications microservice backed by DynamoDB.
- `backend/gateway/`: FastAPI API Gateway with CORS and reverse proxy routing.
- `backend/tests/`: Pytest suite using `moto` in-memory DynamoDB mock.
- `docker-compose.yml` & `backend/Dockerfile`: Full local microservice + DynamoDB Local orchestration.
- `.github/workflows/ci.yml`: Added `backend-checks` Pytest job on Python 3.12.
- `docs/API_CONTRACTS.md`: Documented all microservice routes and DynamoDB table schemas.

## [0.2.0] - Phase 2 (`feat/duolingo-experience`)

### Added
- `expo-haptics` and `react-native-reanimated` for tactile feedback and 60fps animations.
- `components/DuolingoButton.tsx`: 3D-pressable Duolingo-style button with haptic feedback.
- `components/HeartsDisplay.tsx`: Animated hearts/lives indicator (5 max hearts).
- `components/LessonFeedbackSheet.tsx`: Animated bottom feedback drawer with combo streak badges and explanations.
- `components/DailyQuestsCard.tsx`: Daily quests tracker card on `DashboardScreen`.
- `components/LearningPathMap.tsx`: Winding S-curve unit & node learning path map with pulsing active node and `START` badge.
- `types/lesson.ts`: Added `match_pairs` and `cli_builder` interactive lesson content types.
- `components/__tests__/DuolingoComponents.test.tsx`: Unit and component tests for all new Duolingo UI components.

### Changed
- `screens/LessonsListScreen.tsx`: Integrated `LearningPathMap` as the default learning view while preserving search and tag filters.
- `screens/DashboardScreen.tsx`: Added `HeartsDisplay` to header and `DailyQuestsCard` to dashboard.
- `screens/LessonPlayerScreen.tsx`: Added hearts system, combo counter, Check-then-Feedback flow, `match_pairs` and `cli_builder` question types, out-of-hearts modal, and celebration modal.
- `contexts/UserContext.tsx`: Added optional `hearts` and `dailyXP` fields to `User`.
- `services/emailService.ts`, `screens/LoginScreen.tsx`, `screens/SignUpScreen.tsx`, `screens/VerificationScreen.tsx`: Added `__DEV__` email fallback when `EXPO_PUBLIC_RESEND_API_KEY` is unset and inline error messages visible on Web and Mobile.

## [0.1.0] - Phase 1 (`chore/ci-test-baseline`)

### Fixed
- `types/lesson.ts`: Updated `LessonContent.code` type to `string | CodeFrame` to match string code snippets in `data/lessons/by-service/lambda.ts`.
- `contexts/AdventureContext.tsx`: Constructed a typed `Badge` object when awarding adventure completion badges instead of pushing a raw string.
- `hooks/useXP.ts`: Removed invalid `incrementStreak()` call that did not exist on `UserContextType`.
- `components/InputField.tsx`: Extended `TextInputProps` and forwarded props (`autoCapitalize`, `keyboardType`, etc.) to `TextInput`.
- `screens/OnboardingScreen.tsx`: Added `NativeStackNavigationProp<RootStackParamList>` typing to `useNavigation()`.
- `screens/__tests__/ProfileScreen.preservation.test.tsx` & `screens/__tests__/ProfileScreen.bugcondition.test.tsx`: Added `ThemeContext` mock (`useTheme`) so all 6 Jest suites (33 tests) pass.

### Added
- `docs/ARCHITECTURE.md`: Documented the approved Duolingo-style roadmap, Python (FastAPI) microservice architecture, Amazon DynamoDB database design, and Git PR workflow.
- `CHANGELOG.md`: Added project changelog to track every branch and release.
- `.github/workflows/ci.yml`: Added GitHub Actions CI pipeline for TypeScript type-checking and Jest automated tests on PRs and branch pushes.
