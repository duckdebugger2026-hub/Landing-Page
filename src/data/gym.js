// Everything on the /gyms page: packages, add-ons, features, FAQs and the demo.
// Prices are one-time, in rupees, and sit above the general packages in
// data/site.js because gym sites include booking and training content.

export const gymPackages = [
  {
    name: "Gym Starter",
    blurb: "A strong online front door for a single gym.",
    price: "₹14,999",
    popular: false,
    features: [
      "Up to 5 pages",
      "Weekly class timetable and opening hours",
      "Coach profiles and membership plans",
      "Photo gallery of your gym",
      "Free-trial sign-ups to Google Sheets",
      "WhatsApp chat button",
      "Live in 7 days",
    ],
  },
  {
    name: "Gym Pro",
    blurb: "Bookings, training content and nutrition, all in one site.",
    price: "₹27,999",
    popular: true,
    features: [
      "Everything in Gym Starter",
      "Class booking saved to your Google Sheet",
      "Animated exercise library (12 lifts)",
      "Calorie and protein calculator",
      "Google Business Profile setup",
      "1 month of free changes",
    ],
  },
  {
    name: "Gym Elite",
    blurb: "Your website plus a staff panel to run the gym day to day.",
    price: "₹49,999",
    from: true,
    popular: false,
    features: [
      "Everything in Gym Pro",
      "Staff panel: members, attendance and fees",
      "One-tap WhatsApp fee and class reminders",
      "Owner login plus a login for every trainer",
      "Online membership payments (Razorpay)",
      "Multiple branches, Hindi + English",
      "3 months of free changes",
    ],
  },
]

export const gymAddons = [
  { name: "Staff panel for Gym Pro", price: "₹14,999", detail: "Members, attendance, fees, reminders and trainer logins" },
  { name: "Extra exercise animations", price: "₹1,500 each", detail: "Your signature moves, animated like the rest" },
  { name: "Automatic WhatsApp reminders", price: "On request", detail: "Sent on schedule via the WhatsApp Business API" },
  { name: "Hindi + English", price: "₹3,500", detail: "Included in Gym Elite" },
  { name: "Care plan", price: "₹999 / month", detail: "Timetable, price and offer updates, optional" },
]

// `icon` names map to lucide icons in pages/Gyms.jsx; `tier` is the first
// package that includes the feature.
export const gymFeatures = [
  {
    icon: "rupee",
    title: "Timetable and memberships",
    body: "Weekly timetable, coach profiles, membership plans and a free-trial offer, all quick to update.",
    tier: "Gym Starter",
  },
  {
    icon: "images",
    title: "Photo gallery",
    body: "Show the racks, studio and changing rooms, filtered by area, with a full-screen viewer that swipes on phones.",
    tier: "Gym Starter",
  },
  {
    icon: "calendar",
    title: "Class booking",
    body: "Members pick a day and a class and see how many spots are left. No app to install, and bookings close before class starts.",
    tier: "Gym Pro",
  },
  {
    icon: "dumbbell",
    title: "Animated exercise library",
    body: "A coach demonstrates each lift at the right tempo, with steps, cues and common mistakes. Members can pause it or slow it down.",
    tier: "Gym Pro",
  },
  {
    icon: "salad",
    title: "Diet calculator",
    body: "Members get their starting calories and protein, plus a sample day of home-cooked meals.",
    tier: "Gym Pro",
  },
  {
    icon: "panel",
    title: "Staff panel",
    body: "Take attendance, track fees and dues, and send WhatsApp reminders in a tap. Trainers sign in to see their own classes and members.",
    tier: "Gym Elite",
  },
]

// Where the demo buttons go: the gym-website-demo project on Vercel (keep the
// trailing /). It deploys on every push to that repo's main branch.
export const demoUrl = "https://gym-website-demo-nu.vercel.app/"
export const demoLinks = [
  { label: "Gym website", detail: "Timetable, booking, gallery, exercises and diet", file: "index.html" },
  { label: "Staff panel", detail: "Sign in as the owner or a trainer in one tap", file: "admin.html" },
]

// Lifts the hero coach cycles through. Tempo is lower-pause-lift-pause, in seconds.
export const coachMoves = [
  { id: "back-squat", name: "Back squat", tempo: "3-1-1-0" },
  { id: "deadlift", name: "Deadlift", tempo: "2-1-1-0" },
  { id: "kettlebell-swing", name: "Kettlebell swing", tempo: "1-0-1-0" },
  { id: "bench-press", name: "Bench press", tempo: "3-1-1-0" },
  { id: "pull-up", name: "Pull-up", tempo: "3-0-1-1" },
]

export const gymFaqs = [
  {
    q: "Do members need to download an app to book?",
    a: "No. Booking works in the phone's browser. Members pick a class and enter their name and number, and the booking lands in your Google Sheet.",
  },
  {
    q: "What does the staff panel do?",
    a: "It's where you run the gym day to day: mark attendance for each class, see who has paid and who is overdue, record payments and send WhatsApp reminders in a tap. It comes with Gym Elite, or as a ₹14,999 add-on to Gym Pro.",
  },
  {
    q: "Do trainers get their own login?",
    a: "Yes. Every trainer signs in with their own email and password and sees only their classes and members, without fees. You can switch a trainer's login off at any time.",
  },
  {
    q: "How do we update the timetable and prices?",
    a: "Send us a WhatsApp message and we'll update it, usually the same day. The timetable, prices, coaches and offers all live in one settings file, so changes are quick. The optional care plan covers this for ₹999 a month.",
  },
  {
    q: "Can you animate our own exercises?",
    a: "Yes. Gym Pro includes 12 common lifts. Extra exercises, such as your signature moves, are ₹1,500 each.",
  },
  {
    q: "Can members pay for memberships online?",
    a: "Yes, on Gym Elite. We connect Razorpay so members can pay by UPI or card, and every payment shows up in your Razorpay dashboard.",
  },
  {
    q: "We have more than one branch. Can you handle that?",
    a: "Yes. Gym Elite supports multiple branches, each with its own timetable, coaches and bookings.",
  },
  {
    q: "Are there any monthly fees?",
    a: "Not from us. You pay once for the website, plus your domain at actual cost, usually under ₹1,000 a year. The staff panel's database runs on a free tier for most single gyms; if you outgrow it, that's billed at actual cost. The care plan is optional.",
  },
]
