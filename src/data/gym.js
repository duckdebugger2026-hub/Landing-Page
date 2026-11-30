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
    blurb: "For busy gyms and studios with more than one branch.",
    price: "₹49,999",
    from: true,
    popular: false,
    features: [
      "Everything in Gym Pro",
      "Live spots left, cancellations and a staff view",
      "Online membership payments (Razorpay)",
      "Multiple branches and timetables",
      "Hindi + English",
      "3 months of free changes",
    ],
  },
]

export const gymAddons = [
  { name: "Extra exercise animations", price: "₹1,500 each", detail: "Your signature moves, animated like the rest" },
  { name: "Hindi + English", price: "₹3,500", detail: "Included in Gym Elite" },
  { name: "WhatsApp class reminders", price: "On request", detail: "Messaging costs passed on at actual price" },
  { name: "Care plan", price: "₹999 / month", detail: "Timetable, price and offer updates, optional" },
]

// `icon` names map to lucide icons in pages/Gyms.jsx.
export const gymFeatures = [
  {
    icon: "calendar",
    title: "Class booking",
    body: "Members pick a day and a class and see how many spots are left. No app to install, and bookings close before class starts.",
  },
  {
    icon: "dumbbell",
    title: "Animated exercise library",
    body: "A coach demonstrates each lift at the right tempo, with steps, cues and common mistakes. Members can pause it or slow it down.",
  },
  {
    icon: "salad",
    title: "Diet calculator",
    body: "Members get their starting calories and protein, plus a sample day of home-cooked meals.",
  },
  {
    icon: "rupee",
    title: "Timetable and memberships",
    body: "Weekly timetable, coach profiles, membership plans and a free-trial offer, all quick to update.",
  },
]

// The working gym demo lives in public/demos/gym.
export const demoBase = `${import.meta.env.BASE_URL}demos/gym/`
export const demoPages = [
  { label: "Home", file: "index.html" },
  { label: "Book a class", file: "book.html" },
  { label: "Exercises", file: "exercises.html" },
  { label: "Nutrition", file: "diet.html" },
  { label: "Staff panel", file: "admin.html" },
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
    a: "Not from us. You pay once for the website, plus your domain at actual cost, usually under ₹1,000 a year. The care plan is optional.",
  },
]
