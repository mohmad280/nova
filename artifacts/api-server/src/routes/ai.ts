import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, eventsTable, registrationsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

// POST /ai/plan-event
router.post("/ai/plan-event", requireAuth, async (req, res): Promise<void> => {
  const { eventType, goal, expectedAttendees, budget, additionalNotes } = req.body;
  if (!eventType || !goal || !expectedAttendees || !budget) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  // Generate a structured event plan based on inputs (heuristic-based AI simulation)
  const attendees = Number(expectedAttendees);
  const isLarge = attendees > 100;
  const isWorkshop = eventType.toLowerCase().includes("workshop") || eventType.toLowerCase().includes("training");
  const isCompetition = eventType.toLowerCase().includes("competition") || eventType.toLowerCase().includes("hackathon");

  const timeline = [
    { time: "08:00 - 08:30", activity: "Registration & Welcome", duration: "30 min" },
    { time: "08:30 - 09:00", activity: "Opening Ceremony & Introduction", duration: "30 min" },
    ...(isWorkshop ? [
      { time: "09:00 - 10:30", activity: "Session 1: Core Concepts", duration: "90 min" },
      { time: "10:30 - 10:45", activity: "Coffee Break & Networking", duration: "15 min" },
      { time: "10:45 - 12:15", activity: "Session 2: Hands-on Practice", duration: "90 min" },
    ] : isCompetition ? [
      { time: "09:00 - 09:30", activity: "Rules Briefing & Team Formation", duration: "30 min" },
      { time: "09:30 - 13:00", activity: "Competition Round 1", duration: "3.5 hours" },
      { time: "13:00 - 14:00", activity: "Lunch Break", duration: "60 min" },
    ] : [
      { time: "09:00 - 10:00", activity: "Keynote Speaker", duration: "60 min" },
      { time: "10:00 - 10:15", activity: "Break", duration: "15 min" },
      { time: "10:15 - 12:00", activity: "Panel Discussion", duration: "105 min" },
    ]),
    { time: "12:00 - 13:00", activity: "Lunch & Networking", duration: "60 min" },
    ...(isCompetition ? [
      { time: "14:00 - 16:00", activity: "Competition Round 2 / Finals", duration: "120 min" },
      { time: "16:00 - 16:30", activity: "Judging & Results Announcement", duration: "30 min" },
    ] : isWorkshop ? [
      { time: "13:00 - 14:30", activity: "Session 3: Project Work", duration: "90 min" },
      { time: "14:30 - 15:30", activity: "Project Presentations", duration: "60 min" },
    ] : [
      { time: "13:00 - 14:30", activity: "Workshops / Breakout Sessions", duration: "90 min" },
      { time: "14:30 - 15:30", activity: "Q&A and Open Discussion", duration: "60 min" },
    ]),
    { time: "15:30 - 16:00", activity: "Closing Ceremony & Certificate Distribution", duration: "30 min" },
    { time: "16:00 - 16:30", activity: "Networking & Photo Opportunity", duration: "30 min" },
  ];

  const segments = isWorkshop
    ? [
        { name: "Foundation", description: "Core concepts and theoretical framework" },
        { name: "Practice", description: "Hands-on exercises and guided labs" },
        { name: "Application", description: "Real-world project implementation" },
      ]
    : isCompetition
    ? [
        { name: "Orientation", description: "Team setup, rules, and strategy planning" },
        { name: "Competition", description: "Main competitive rounds with judging criteria" },
        { name: "Awards", description: "Results announcement and prize distribution" },
      ]
    : [
        { name: "Opening", description: "Welcome, introductions, and agenda overview" },
        { name: "Main Content", description: "Core presentations and expert insights" },
        { name: "Interaction", description: "Q&A, networking, and knowledge sharing" },
      ];

  const activities = [
    "Live polling and audience Q&A using Mentimeter",
    isLarge ? "Breakout rooms for small group discussions" : "Interactive group exercises",
    "Speed networking sessions (5-minute introductions)",
    isWorkshop ? "Live coding / hands-on demos" : "Panel discussion with experts",
    isCompetition ? "Real-time leaderboard display" : "Case study presentations by participants",
    "Social media wall showing event hashtag posts",
    "Feedback collection via QR code survey",
  ];

  const supplies = [
    `${attendees} printed programs / agenda cards`,
    `${attendees} name badges and lanyards`,
    "Banner stands and event branding materials",
    isWorkshop ? `${Math.ceil(attendees / 10)} sets of workshop materials` : "Speaker presentation clickers",
    isCompetition ? "Trophy and medals for top 3 teams" : "Branded notebooks and pens",
    `${attendees} certificate templates (digital or printed)`,
    `${Math.ceil(attendees / 20)} sticker packs`,
    "Photobooth props and backdrop",
    isLarge ? "Wireless microphone sets (4-6 units)" : "Tabletop microphone",
    "Projector or large LED screen",
  ];

  const ideas = [
    "Create a dedicated event hashtag and display live Twitter/Instagram wall",
    "Set up a photo booth corner with branded props for social media sharing",
    isCompetition ? "Stream the competition live on YouTube or social media" : "Record sessions for post-event content",
    "Offer digital certificates via email immediately after the event",
    "Create a WhatsApp or Telegram group for participants to stay connected",
    "Gamify participation: give points for asking questions, attending all sessions, networking",
    isWorkshop ? "Provide take-home resources: slides, code repos, reading lists" : "Publish a post-event report with key insights and speaker quotes",
    `Partner with ${Math.ceil(attendees / 50)} local companies for sponsorship or prizes`,
    "Survey participants 1 week later for long-term impact assessment",
  ];

  res.json({ timeline, segments, activities, supplies, ideas });
});

// GET /ai/learning-path
router.get("/ai/learning-path", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const goal = user.careerGoals ?? user.interests ?? "General Professional Development";

  // Get available published events to include in the path
  const events = await db
    .select()
    .from(eventsTable)
    .where(eq(eventsTable.status, "published"))
    .limit(50);

  // Build learning path steps based on career goal
  const goalLower = goal.toLowerCase();
  const isAI = goalLower.includes("ai") || goalLower.includes("machine learning") || goalLower.includes("data");
  const isWeb = goalLower.includes("web") || goalLower.includes("frontend") || goalLower.includes("full");
  const isCyber = goalLower.includes("security") || goalLower.includes("cyber");
  const isBusiness = goalLower.includes("business") || goalLower.includes("entrepreneur") || goalLower.includes("management");

  // Find matching events
  const findEvent = (keywords: string[]) =>
    events.find(e =>
      keywords.some(k => e.title.toLowerCase().includes(k) || e.field.toLowerCase().includes(k))
    );

  let steps;
  if (isAI) {
    const pyEvent = findEvent(["python", "programming", "coding"]);
    const mlEvent = findEvent(["machine learning", "ml", "data science"]);
    const aiEvent = findEvent(["ai", "artificial intelligence", "deep learning"]);
    steps = [
      { order: 1, title: "Python Programming Fundamentals", description: "Learn Python syntax, data structures, and basic algorithms — the foundation of any AI career.", eventId: pyEvent?.id ?? null, eventTitle: pyEvent?.title ?? null },
      { order: 2, title: "Data Analysis & Visualization", description: "Master pandas, numpy, and matplotlib to work with real datasets and extract insights.", eventId: null, eventTitle: null },
      { order: 3, title: "Machine Learning Essentials", description: "Understand supervised and unsupervised learning, train your first models, and evaluate performance.", eventId: mlEvent?.id ?? null, eventTitle: mlEvent?.title ?? null },
      { order: 4, title: "Deep Learning & Neural Networks", description: "Explore CNNs, RNNs, and transformers with hands-on projects using TensorFlow or PyTorch.", eventId: aiEvent?.id ?? null, eventTitle: aiEvent?.title ?? null },
      { order: 5, title: "AI Project & Portfolio", description: "Build a complete end-to-end AI project — from data collection to deployment — to showcase your skills.", eventId: null, eventTitle: null },
    ];
  } else if (isWeb) {
    steps = [
      { order: 1, title: "HTML & CSS Fundamentals", description: "Build your first web pages with semantic HTML and modern CSS layouts.", eventId: null, eventTitle: null },
      { order: 2, title: "JavaScript & TypeScript", description: "Master JavaScript fundamentals and TypeScript for scalable web applications.", eventId: null, eventTitle: null },
      { order: 3, title: "React & Modern Frontend", description: "Build interactive UIs with React, hooks, and state management.", eventId: null, eventTitle: null },
      { order: 4, title: "Backend & APIs", description: "Create RESTful APIs with Node.js, Express, and databases.", eventId: null, eventTitle: null },
      { order: 5, title: "Full-Stack Project", description: "Deploy a complete web application from frontend to backend to cloud.", eventId: null, eventTitle: null },
    ];
  } else if (isCyber) {
    steps = [
      { order: 1, title: "Networking Fundamentals", description: "Understand TCP/IP, DNS, HTTP, and how networks communicate.", eventId: null, eventTitle: null },
      { order: 2, title: "Linux & Command Line", description: "Master the Linux environment — the primary platform for security professionals.", eventId: null, eventTitle: null },
      { order: 3, title: "Ethical Hacking Basics", description: "Learn penetration testing fundamentals, vulnerability assessment, and OWASP Top 10.", eventId: null, eventTitle: null },
      { order: 4, title: "Digital Forensics", description: "Investigate incidents, analyze malware, and understand forensic techniques.", eventId: null, eventTitle: null },
      { order: 5, title: "Security Certification Prep", description: "Prepare for CompTIA Security+ or CEH to validate your cybersecurity skills.", eventId: null, eventTitle: null },
    ];
  } else {
    steps = [
      { order: 1, title: "Communication & Presentation Skills", description: "Develop professional communication and public speaking abilities.", eventId: null, eventTitle: null },
      { order: 2, title: "Project Management Fundamentals", description: "Learn Agile, Scrum, and project planning methodologies.", eventId: null, eventTitle: null },
      { order: 3, title: "Leadership & Team Dynamics", description: "Build leadership skills and learn to manage diverse teams effectively.", eventId: null, eventTitle: null },
      { order: 4, title: "Industry Knowledge & Networking", description: "Understand your target industry and build a professional network.", eventId: null, eventTitle: null },
      { order: 5, title: "Career Launch Project", description: "Complete a capstone project that demonstrates your skills to potential employers.", eventId: null, eventTitle: null },
    ];
  }

  res.json({ goal, steps });
});

export default router;
