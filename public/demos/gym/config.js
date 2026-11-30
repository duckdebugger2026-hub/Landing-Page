/* config.js — all client content for every page.
   Your admin app can generate this file as:
     "window.SITE_CONFIG = " + JSON.stringify(data) + ";"
   Text fields accept placeholders such as {gym.name} or {contact.city}. */
window.SITE_CONFIG = {
  gym: {
    name: "Kilo Strength Club",
    logo: "",
    currency: "₹",
    locale: "en-IN",
    timezone: "Asia/Kolkata",
    timeFormat: "12h",
  },
  seo: {
    title: "{gym.name} | Coached strength training in {contact.city}",
    description:
      "Small-group barbell, conditioning and mobility classes in {contact.city}. Your first session is free.",
  },
  nav: [
    { label: "Classes", href: "index.html#classes" },
    { label: "Book a class", href: "book.html" },
    { label: "Exercises", href: "exercises.html" },
    { label: "Nutrition", href: "diet.html" },
    { label: "Membership", href: "index.html#membership" },
    { label: "Find us", href: "index.html#visit" },
  ],
  contact: {
    phone: "+91 98765 43210",
    whatsapp: "+91 98765 43210",
    email: "hello@kilostrength.club",
    addressLines: ["Unit 4, Mill Yard", "22 Station Road", "Riverside"],
    city: "Riverside",
    mapQuery: "",
    directionsNote:
      "Free parking behind the building. Look for the blue roller door.",
  },
  hours: {
    mon: ["05:30", "22:00"],
    tue: ["05:30", "22:00"],
    wed: ["05:30", "22:00"],
    thu: ["05:30", "22:00"],
    fri: ["05:30", "21:00"],
    sat: ["07:00", "14:00"],
    sun: null,
  },
  hero: {
    headline: "Get strong with\ncoaches who watch\nevery rep.",
    intro:
      "Small-group barbell, conditioning and mobility classes in {contact.city}. Your first session is free, and a coach sets your starting weights with you.",
    primaryCta: "Try a free session",
    secondaryCta: "Book a class",
  },
  sections: {
    classesTitle: "Pick how hard you want to work today.",
    classesIntro:
      "Every class is graded like a bumper plate. Red is the hardest session of the week, white is the gentlest, and your coach scales each one to you.",
    timetableTitle: "Timetable",
    coachesTitle: "Your coaches",
    coachesIntro:
      "Classes are capped at eight people, so the coach running yours learns your name, your lifts and which knee to keep an eye on.",
    galleryTitle: "Take a look around",
    galleryIntro:
      "Racks you never queue for, a quiet studio for mobility work and changing rooms with lockers for every member.",
    membershipTitle: "Membership",
    membershipIntro:
      "No joining fee. Pause for up to eight weeks a year when work or travel gets in the way.",
    visitTitle: "Find us",
  },
  pages: {
    book: {
      title: "Book a class",
      intro:
        "Pick a day, choose a class and you're on the list. Bookings close {booking.cutoffMinutes} minutes before each class starts.",
    },
    diet: {
      title: "Eat for\nyour training",
      intro:
        "Find your starting calories and protein, see a sample day of home cooking, and learn the habits our coaches actually teach.",
    },
    exercises: {
      title: "Exercise\nlibrary",
      intro:
        "How we teach the main lifts at {gym.name}, with the cues our coaches use on the floor.",
    },
  },
  programs: [
    {
      id: "barbell",
      name: "Barbell club",
      intensity: 25,
      minutes: 75,
      capacity: 8,
      summary:
        "Squat, bench, deadlift and the Olympic lifts, coached in groups of eight.",
      details:
        "Classes follow eight-week blocks with a testing week at the end. Your coach writes your working weights, watches every heavy set and changes the plan when sleep or work gets in the way.",
    },
    {
      id: "engine",
      name: "Engine",
      intensity: 20,
      minutes: 45,
      capacity: 12,
      summary:
        "Intervals on rowers, bikes and sleds, plus heavy carries. Short, hard and scalable.",
      details:
        "Each session has a target heart-rate zone on the board. New members work one zone lower for their first month while we learn how they recover.",
    },
    {
      id: "foundations",
      name: "Foundations",
      intensity: 15,
      minutes: 60,
      capacity: 6,
      summary:
        "Four weeks to learn the main lifts properly before you join Barbell club.",
      details:
        "Eight sessions covering the squat, hinge, press and pull. You finish with your own starting weights and a coach who already knows how you move.",
    },
    {
      id: "strong50",
      name: "Strong at 50+",
      intensity: 10,
      minutes: 50,
      capacity: 10,
      summary:
        "Strength and balance work for members over fifty, at a pace that suits you.",
      details:
        "Machines, dumbbells and light barbells, with proper rest between sets. Plenty of members join on advice from their physio, and we're happy to speak with them.",
    },
    {
      id: "mobility",
      name: "Mobility",
      intensity: 5,
      minutes: 40,
      capacity: 14,
      summary:
        "Slow, guided work for hips, shoulders and backs that sit at a desk all day.",
      details:
        "Bring nothing. It's a good rest-day class, and the easiest place to start if you're not sure which class suits you.",
    },
  ],
  schedule: {
    mon: [
      { time: "06:00", program: "barbell", coach: "Meera" },
      { time: "07:15", program: "engine", coach: "Daniel" },
      { time: "12:30", program: "mobility", coach: "Tom" },
      { time: "17:30", program: "foundations", coach: "Priya" },
      { time: "18:30", program: "barbell", coach: "Meera" },
      { time: "19:45", program: "engine", coach: "Daniel" },
    ],
    tue: [
      { time: "06:00", program: "engine", coach: "Daniel" },
      { time: "07:15", program: "mobility", coach: "Tom" },
      { time: "10:00", program: "strong50", coach: "Priya" },
      { time: "18:00", program: "barbell", coach: "Meera" },
      { time: "19:30", program: "foundations", coach: "Priya" },
    ],
    wed: [
      { time: "06:00", program: "barbell", coach: "Meera" },
      { time: "07:15", program: "engine", coach: "Daniel" },
      { time: "12:30", program: "mobility", coach: "Tom" },
      { time: "17:30", program: "strong50", coach: "Priya" },
      { time: "18:30", program: "barbell", coach: "Meera" },
      { time: "19:45", program: "engine", coach: "Daniel" },
    ],
    thu: [
      { time: "06:00", program: "engine", coach: "Daniel" },
      { time: "07:15", program: "mobility", coach: "Tom" },
      { time: "10:00", program: "strong50", coach: "Priya" },
      { time: "18:00", program: "barbell", coach: "Meera" },
      { time: "19:30", program: "foundations", coach: "Priya" },
    ],
    fri: [
      { time: "06:00", program: "barbell", coach: "Meera" },
      { time: "07:15", program: "engine", coach: "Daniel" },
      { time: "17:30", program: "engine", coach: "Daniel" },
      { time: "18:30", program: "mobility", coach: "Tom" },
    ],
    sat: [
      { time: "08:00", program: "barbell", coach: "Meera" },
      { time: "09:30", program: "foundations", coach: "Priya" },
      { time: "10:45", program: "strong50", coach: "Priya" },
      { time: "12:00", program: "mobility", coach: "Tom" },
    ],
    sun: [],
  },
  coaches: [
    {
      name: "Meera Nair",
      role: "Head coach",
      bio: "Competed in weightlifting for nine years. Writes every Barbell club block.",
      photo: "",
    },
    {
      name: "Daniel Okafor",
      role: "Conditioning",
      bio: "Former club rower. Runs Engine and knows exactly when to tell you to slow down.",
      photo: "",
    },
    {
      name: "Priya Shah",
      role: "Foundations and 50+",
      bio: "Physiotherapist by training. Teaches new members to lift with confidence.",
      photo: "",
    },
    {
      name: "Tom Reyes",
      role: "Mobility",
      bio: "Yoga teacher turned strength coach. Runs the lunchtime and weekend sessions.",
      photo: "",
    },
  ],
  // Gallery photos. `area` groups them into the filter buttons; leave the list
  // empty to hide the section. These demo photos are free Unsplash images
  // (unsplash.com/license); swap in the gym's own photos before going live.
  gallery: [
    {
      src: "https://images.unsplash.com/photo-1689877020200-403d8542d95d",
      alt: "The main training floor with racks, benches and machines",
      caption: "The main floor",
      area: "Strength",
    },
    {
      src: "https://images.unsplash.com/photo-1784798228092-659924b1a15b",
      alt: "Power racks loaded with barbells and plates",
      caption: "Power racks",
      area: "Strength",
    },
    {
      src: "https://images.unsplash.com/photo-1586066626871-9e697071bda6",
      alt: "A rack of black and silver dumbbells",
      caption: "Dumbbell racks",
      area: "Free weights",
    },
    {
      src: "https://images.unsplash.com/photo-1771270786606-f5a0e57db762",
      alt: "Gym rings, ropes and bands hanging on a wooden wall",
      caption: "Mobility kit",
      area: "Studio",
    },
    {
      src: "https://images.unsplash.com/photo-1597076537061-a6b58163aa45",
      alt: "Rows of kettlebells on a rack",
      caption: "Kettlebell wall",
      area: "Free weights",
    },
    {
      src: "https://images.unsplash.com/photo-1761971975651-4fdd4abc200f",
      alt: "A bright studio with yoga mats and exercise balls",
      caption: "Mobility studio",
      area: "Studio",
    },
    {
      src: "https://images.unsplash.com/photo-1781274326569-7120016a6c7e",
      alt: "Changing room with dark lockers and wooden benches",
      caption: "Changing rooms",
      area: "Changing rooms",
    },
    {
      src: "https://images.unsplash.com/photo-1765728617805-b9f22d64e5b3",
      alt: "A row of treadmills and bikes on the cardio deck",
      caption: "Cardio deck",
      area: "Cardio",
    },
  ],
  plans: [
    {
      name: "Open gym",
      monthly: 1499,
      yearly: 14990,
      highlight: false,
      badge: "",
      features: [
        "Racks, platforms and conditioning kit",
        "Train any time we're staffed",
        "Add a class for ₹300",
      ],
    },
    {
      name: "Two a week",
      monthly: 2499,
      yearly: 24990,
      highlight: false,
      badge: "",
      features: [
        "Any two classes each week",
        "Open gym on your other days",
        "Progress check every month",
      ],
    },
    {
      name: "Unlimited",
      monthly: 3999,
      yearly: 39990,
      highlight: true,
      badge: "Most members choose this",
      features: [
        "Every class on the timetable",
        "Open gym whenever we're staffed",
        "A written plan for solo sessions",
        "Monthly nutrition check-in",
      ],
    },
  ],
  freeSession: {
    title: "Your first session is free.",
    text: "Tell us when suits you and a coach will call to book you in. Bring trainers and a water bottle; we'll handle the rest.",
    button: "Request my free session",
    endpoint: "",
  },
  booking: {
    daysAhead: 14,
    cutoffMinutes: 30,
    defaultCapacity: 8,
    policy:
      "Can't make it? Cancel at least 2 hours before the class so someone else can take your spot.",
    endpoint: "",
    availabilityUrl: "",
    cancelEndpoint: "",
  },
  diet: {
    calcTitle: "Your starting numbers",
    calcIntro:
      "A quick estimate of calories and protein for your goal. Your coach can fine-tune it at a check-in.",
    disclaimer:
      "These numbers are a starting point for healthy adults, not medical advice. If you're pregnant, managing a health condition, or have a history of disordered eating, please speak to a doctor or registered dietitian first.",
    mealsTitle: "A sample day",
    mealsIntro:
      "Built from everyday home food. Swap meals between days freely, and aim to hit your protein.",
    tipsTitle: "Habits our coaches teach",
    ctaTitle: "Want a plan built around you?",
    ctaText:
      "Members on Unlimited get a nutrition check-in with their coach every month.",
    plans: [
      {
        label: "Vegetarian",
        meals: [
          {
            when: "Breakfast",
            name: "Moong dal chilla with paneer",
            detail: "2 chillas, 50 g paneer filling, mint chutney",
            kcal: 420,
            protein: 28,
          },
          {
            when: "Lunch",
            name: "Rajma, rice and salad",
            detail: "1 cup rajma, 1 cup cooked rice, cucumber and onion",
            kcal: 560,
            protein: 22,
          },
          {
            when: "Before training",
            name: "Hung curd with banana",
            detail: "200 g hung curd or Greek yoghurt, 1 banana",
            kcal: 290,
            protein: 20,
          },
          {
            when: "Dinner",
            name: "Paneer or tofu stir-fry with rotis",
            detail: "100 g paneer or 150 g tofu, mixed vegetables, 2 rotis",
            kcal: 580,
            protein: 34,
          },
          {
            when: "Snack",
            name: "Roasted chana and milk",
            detail: "30 g roasted chana, 1 glass of milk",
            kcal: 280,
            protein: 16,
          },
        ],
      },
      {
        label: "Eggetarian",
        meals: [
          {
            when: "Breakfast",
            name: "Masala omelette on toast",
            detail: "3 eggs, onion and tomato, 2 slices whole-wheat toast",
            kcal: 450,
            protein: 27,
          },
          {
            when: "Lunch",
            name: "Dal, rice, sabzi and curd",
            detail: "1 cup dal, 1 cup rice, a bowl of sabzi, curd",
            kcal: 580,
            protein: 24,
          },
          {
            when: "Before training",
            name: "Sprouts chaat",
            detail: "1 cup moong sprouts, onion, tomato, lemon",
            kcal: 220,
            protein: 12,
          },
          {
            when: "Dinner",
            name: "Egg bhurji with rotis",
            detail: "2 whole eggs and 3 whites, 2 rotis, salad",
            kcal: 520,
            protein: 32,
          },
          {
            when: "Snack",
            name: "Greek yoghurt with fruit",
            detail: "200 g Greek yoghurt, a handful of berries or papaya",
            kcal: 280,
            protein: 20,
          },
        ],
      },
      {
        label: "Non-vegetarian",
        meals: [
          {
            when: "Breakfast",
            name: "Oats with milk, whey and banana",
            detail: "60 g oats, 1 glass of milk, 1 scoop whey, 1 banana",
            kcal: 480,
            protein: 38,
          },
          {
            when: "Lunch",
            name: "Chicken curry, rice and salad",
            detail: "150 g chicken, 1 cup cooked rice, salad",
            kcal: 620,
            protein: 42,
          },
          {
            when: "Before training",
            name: "Fruit and a few nuts",
            detail: "1 apple or banana, 10 almonds",
            kcal: 230,
            protein: 5,
          },
          {
            when: "Dinner",
            name: "Grilled fish with rotis",
            detail: "150 g fish, sautéed vegetables, 2 rotis",
            kcal: 520,
            protein: 38,
          },
          {
            when: "Snack",
            name: "Curd with roasted seeds",
            detail: "1 bowl curd, 1 tbsp pumpkin or sunflower seeds",
            kcal: 220,
            protein: 12,
          },
        ],
      },
    ],
    tips: [
      "Build each meal around a protein you can see: dal, paneer, eggs, chicken, fish or tofu.",
      "Eat a carb-based meal one to three hours before training. You'll lift more and recover faster.",
      "Spread protein across three to five meals instead of one big serving at night.",
      "Drink water steadily through the day, and a little more on training days.",
      "Change one habit at a time and keep it for two weeks before adding the next.",
      "Supplements are optional. Whey and creatine have solid evidence; most others don't.",
    ],
  },
  exercises: [
    {
      id: "back-squat",
      name: "Back squat",
      muscles: ["Legs", "Glutes"],
      equipment: "Barbell",
      level: "Intermediate",
      tempo: "3-1-1-0",
      video: "",
      steps: [
        "Set the bar on your upper back, just below the bony bump at the base of your neck.",
        "Walk it out in two or three steps and stand with feet about shoulder-width, toes turned out slightly.",
        "Brace your stomach, then sit down between your heels until your hips are at or below knee height.",
        "Drive up through your whole foot, with your chest and hips rising together.",
      ],
      cues: [
        "Knees track over your toes",
        "Breathe in and brace before every rep",
      ],
      mistakes: [
        "Heels lifting off the floor",
        "Hips shooting up before your chest",
      ],
    },
    {
      id: "deadlift",
      name: "Deadlift",
      muscles: ["Back", "Legs", "Glutes"],
      equipment: "Barbell",
      level: "Intermediate",
      tempo: "2-1-1-0",
      video: "",
      steps: [
        "Stand with the bar over the middle of your feet, feet hip-width apart.",
        "Hinge down and grip the bar just outside your legs, shins touching the bar.",
        "Lift your chest until your back is flat and the bar feels tight in your hands.",
        "Push the floor away and stand tall, then lower the bar back down along your legs.",
      ],
      cues: [
        "Keep the bar touching your legs the whole way",
        "Finish by squeezing your glutes, not leaning back",
      ],
      mistakes: ["Rounding your lower back", "Jerking the bar off the floor"],
    },
    {
      id: "romanian-deadlift",
      name: "Romanian deadlift",
      muscles: ["Legs", "Glutes", "Back"],
      equipment: "Barbell",
      level: "Beginner",
      tempo: "3-0-1-1",
      video: "",
      steps: [
        "Stand tall holding the bar at hip height, hands just outside your thighs.",
        "Soften your knees slightly and keep that bend fixed.",
        "Push your hips back and slide the bar down your thighs until you feel a strong stretch in your hamstrings.",
        "Drive your hips forward to stand back up, keeping the bar close.",
      ],
      cues: [
        "Think hips back, not chest down",
        "Stop when your back wants to round",
      ],
      mistakes: [
        "Bending the knees more as you go, turning it into a squat",
        "Letting the bar drift away from your legs",
      ],
    },
    {
      id: "bench-press",
      name: "Bench press",
      muscles: ["Chest", "Shoulders", "Arms"],
      equipment: "Barbell",
      level: "Intermediate",
      tempo: "3-1-1-0",
      video: "",
      steps: [
        "Lie on the bench with your eyes under the bar and feet flat on the floor.",
        "Grip slightly wider than shoulder-width, squeeze your shoulder blades together and unrack.",
        "Lower the bar under control to the lower part of your chest.",
        "Press up and slightly back until your arms are straight.",
      ],
      cues: [
        "Wrists stacked over elbows",
        "Use a spotter or safety arms on heavy sets",
      ],
      mistakes: [
        "Bouncing the bar off your chest",
        "Flaring your elbows straight out to the sides",
      ],
    },
    {
      id: "overhead-press",
      name: "Overhead press",
      muscles: ["Shoulders", "Arms"],
      equipment: "Barbell",
      level: "Intermediate",
      tempo: "2-0-1-1",
      video: "",
      steps: [
        "Start with the bar on the front of your shoulders, hands just outside shoulder-width.",
        "Squeeze your glutes and brace so your lower back doesn't arch.",
        "Press the bar straight up, moving your head back slightly to let it pass.",
        "Finish with the bar over your mid-foot and your head through, then lower to your shoulders.",
      ],
      cues: ["Ribs down", "The bar travels in a straight line"],
      mistakes: [
        "Leaning back to push the bar up",
        "Pressing the bar out in front of you",
      ],
    },
    {
      id: "barbell-row",
      name: "Barbell row",
      muscles: ["Back", "Arms"],
      equipment: "Barbell",
      level: "Intermediate",
      tempo: "2-1-1-1",
      video: "",
      steps: [
        "Hinge forward until your torso is around 45 degrees, bar hanging at arm's length.",
        "Brace and keep your back flat.",
        "Pull the bar to your lower ribs, leading with your elbows.",
        "Lower it under control without letting your back round.",
      ],
      cues: [
        "Squeeze your shoulder blades at the top",
        "Your torso stays still; only your arms move",
      ],
      mistakes: [
        "Heaving the weight up with your hips",
        "Shrugging the bar towards your neck",
      ],
    },
    {
      id: "pull-up",
      name: "Pull-up",
      muscles: ["Back", "Arms"],
      equipment: "Bodyweight",
      level: "Advanced",
      tempo: "3-0-1-1",
      video: "",
      steps: [
        "Hang from the bar with hands just wider than shoulder-width, palms facing away.",
        "Pull your shoulders down away from your ears before you bend your arms.",
        "Pull until your chin clears the bar.",
        "Lower all the way to straight arms under control.",
      ],
      cues: [
        "Drive your elbows towards your back pockets",
        "Use a band or the assisted machine until you can do five clean reps",
      ],
      mistakes: ["Kicking or swinging to get up", "Stopping halfway down"],
    },
    {
      id: "goblet-squat",
      name: "Goblet squat",
      muscles: ["Legs", "Glutes"],
      equipment: "Kettlebell",
      level: "Beginner",
      tempo: "3-1-1-0",
      video: "",
      steps: [
        "Hold a kettlebell or dumbbell close to your chest, elbows pointing down.",
        "Stand with feet a little wider than hip-width.",
        "Sit down between your heels, letting your elbows brush the insides of your knees.",
        "Stand up by pushing through your whole foot.",
      ],
      cues: ["Keep the weight touching your chest", "Chest stays tall"],
      mistakes: ["Heels lifting off the floor", "Knees collapsing inwards"],
    },
    {
      id: "hip-thrust",
      name: "Hip thrust",
      muscles: ["Glutes", "Legs"],
      equipment: "Barbell",
      level: "Beginner",
      tempo: "2-0-1-2",
      video: "",
      steps: [
        "Sit with your upper back against a bench and a padded bar across your hips.",
        "Plant your feet flat, about hip-width apart, knees bent.",
        "Drive through your heels to lift your hips until you're flat from shoulders to knees.",
        "Hold and squeeze your glutes, then lower under control.",
      ],
      cues: ["Tuck your chin and look forward", "Shins vertical at the top"],
      mistakes: [
        "Arching your lower back instead of using your glutes",
        "Pushing through your toes",
      ],
    },
    {
      id: "walking-lunge",
      name: "Walking lunge",
      muscles: ["Legs", "Glutes"],
      equipment: "Dumbbell",
      level: "Beginner",
      tempo: "2-0-1-0",
      video: "",
      steps: [
        "Stand tall holding a dumbbell in each hand.",
        "Take a long step forward and lower until your back knee nearly touches the floor.",
        "Push through your front foot to stand and bring your back leg through into the next step.",
        "Keep alternating legs for the set distance or reps.",
      ],
      cues: [
        "Front knee follows your toes",
        "Stay tall rather than leaning over the front leg",
      ],
      mistakes: [
        "Short steps that put all the load on your knee",
        "Letting the front knee cave in",
      ],
    },
    {
      id: "kettlebell-swing",
      name: "Kettlebell swing",
      muscles: ["Glutes", "Legs", "Back"],
      equipment: "Kettlebell",
      level: "Intermediate",
      tempo: "1-0-1-0",
      video: "",
      steps: [
        "Stand with feet a little wider than your hips, kettlebell on the floor a foot in front of you.",
        "Hinge, grip the bell and hike it back between your legs.",
        "Snap your hips forward to float the bell to chest height. Your arms only guide it.",
        "Let it fall back, hinge to receive it and go straight into the next rep.",
      ],
      cues: [
        "It's a hip snap, not a squat or a front raise",
        "Stand tall and squeeze your glutes at the top",
      ],
      mistakes: [
        "Lifting the bell with your arms",
        "Squatting down instead of hinging",
      ],
    },
    {
      id: "plank",
      name: "Plank",
      muscles: ["Core"],
      equipment: "Bodyweight",
      level: "Beginner",
      hold: 40,
      video: "",
      steps: [
        "Rest on your forearms with your elbows under your shoulders.",
        "Step your feet back so your body forms a straight line from head to heels.",
        "Brace your stomach and squeeze your glutes.",
        "Breathe steadily and hold for the set time.",
      ],
      cues: [
        "Push the floor away with your forearms",
        "Imagine pulling your elbows towards your toes",
      ],
      mistakes: ["Hips sagging towards the floor", "Holding your breath"],
    },
  ],
  social: {
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
    facebook: "",
  },
  theme: {
    blue: "#1E46B4",
    red: "#E0322B",
    yellow: "#F5C518",
    green: "#1F9A55",
    ink: "#0E1630",
    chalk: "#F1F2EF",
  },
};
