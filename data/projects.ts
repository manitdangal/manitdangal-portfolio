/**
 * All project content lives here. To add a project, copy one object, change
 * the slug and fill it in — the homepage section, /projects/[slug] page,
 * sitemap entry, OG image and JSON-LD are all generated from it.
 *
 * Lines marked VERIFY are written from the project brief; check them against
 * the real build and correct anything that differs.
 */

export type ProjectImage = {
  /** Path under /public, e.g. "/images/projects/pump-01.webp". */
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Project = {
  slug: string;
  title: string;
  /** Short label for cards, nav and breadcrumbs. */
  shortTitle: string;
  kicker: string;
  /** One or two sentences for the homepage section and cards. */
  summary: string;
  /** Meta description, ~150 characters. */
  description: string;
  keywords: string[];
  /** CSS colour used as the page accent. */
  accent: string;
  featured?: boolean;
  schemaType: "CreativeWork" | "SoftwareApplication";
  /** Which 3D world the camera visits for this project (stage 3). */
  world: "prism" | "farm" | "road" | "phones";
  facts: { label: string; value: string }[];
  hardware?: { part: string; role: string }[];
  links?: { label: string; href: string }[];
  /** Left-to-right flow rendered as the architecture diagram. */
  diagram: { caption: string; stages: { label: string; items: string[] }[] };
  sections: { heading: string; paragraphs: string[] }[];
  images: ProjectImage[];
  updated: string;
};

export const projects: Project[] = [
  {
    slug: "pink-floyd-prism-led",
    title: "The Dark Side of the Moon Prism",
    shortTitle: "LED Prism",
    kicker: "LED art · featured build",
    summary:
      "Pink Floyd's prism rebuilt in addressable RGB LEDs on a custom microcontroller board. White light in, rainbow out — for $20 instead of $155.",
    description:
      "A DIY Pink Floyd Dark Side of the Moon prism built from addressable RGB LEDs and a microcontroller for $20 — 7.7× cheaper than the $155 retail version.",
    keywords: [
      "Pink Floyd prism LED",
      "Dark Side of the Moon LED lamp DIY",
      "addressable RGB LED art",
      "ESP32 LED project",
    ],
    accent: "#bf5af2",
    featured: true,
    schemaType: "CreativeWork",
    world: "prism",
    facts: [
      { label: "Build cost", value: "$20" },
      { label: "Retail equivalent", value: "$155" },
      { label: "Saving", value: "7.7× cheaper" },
      { label: "Type", value: "LED wall art" },
    ],
    hardware: [
      { part: "Addressable RGB LEDs", role: "Every pixel set individually: beam, prism outline and spectrum" },
      { part: "Microcontroller board", role: "Runs the animation and drives the LED data line" },
      { part: "5 V power supply", role: "Feeds the LEDs and the controller" },
      { part: "Backboard and diffuser", role: "Holds the layout and softens each LED into a line of light" },
    ],
    diagram: {
      caption: "Signal path of the LED prism: one data line, three zones of light.",
      stages: [
        { label: "Power", items: ["5 V supply"] },
        { label: "Control", items: ["Microcontroller", "Animation firmware"] },
        { label: "Light in", items: ["White beam pixels"] },
        { label: "Prism", items: ["Triangle outline pixels"] },
        { label: "Light out", items: ["Six-band rainbow pixels"] },
      ],
    },
    sections: [
      {
        heading: "The idea",
        paragraphs: [
          "The cover of Pink Floyd's The Dark Side of the Moon is one of the most recognisable images in music: a single beam of white light hits a glass prism and leaves as a rainbow. It is also a physics diagram. It shows dispersion, the fact that glass bends each colour of light by a slightly different amount, so white light fans out into its spectrum.",
          "I wanted that image on my wall as actual light rather than a print. Licensed LED versions exist, but the one I found retails for about $155, which is a lot of money for a student in Nepal. So I treated the price as the design constraint and built my own for $20 — 7.7 times cheaper — out of addressable RGB LEDs and a microcontroller.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "The piece is divided into three zones of light. On the left, a straight run of pixels forms the incoming beam and is held at pure white. In the centre, pixels trace the triangular outline of the prism. On the right, the pixels fan out in bands that step through red, orange, yellow, green, blue and violet, in the same order as the album art.",
          "Addressable LEDs are what make this possible with so few parts. Every pixel carries its own tiny driver chip, and the whole chain is controlled over a single data wire. The microcontroller sends a stream of colour values down that wire; the first pixel takes the first value and passes the rest along. That means the entire artwork — beam, prism and rainbow — needs only power, ground and one signal pin.",
          "Because each pixel is individually controlled, the piece does not have to sit still. The firmware animates it: the white beam travels in from the left, reaches the prism, the outline lights up, and the colours spill out on the far side. It reads the way the album cover reads, left to right, as if the light were really passing through glass.",
        ],
      },
      {
        heading: "Building it for $20",
        paragraphs: [
          "Almost all of the cost in a build like this is the LEDs, so the layout was planned around using as few pixels as would still look continuous. A diffuser in front of the LEDs does the rest of the work, blending separate points into clean lines so that the beam looks like a beam and not a row of dots.",
          "Power was the other thing to respect. A white pixel is the most power-hungry state an RGB LED can be in, because all three colour channels are on at once, and this design has a white beam at its centre. Capping the overall brightness in firmware kept the current draw comfortably inside what a small 5 V supply can deliver, and it also made the colours look richer in a dark room.",
          "The result is a piece that costs $20 in parts against $155 for the retail equivalent, and unlike the retail one it is fully reprogrammable: new animations are a firmware upload away.",
        ],
      },
      {
        heading: "What I learned",
        paragraphs: [
          "This project sits exactly where I like to work, between building and art. The technical lessons were practical ones: budget the power before soldering anything, keep the data line short and clean, and let software limits protect the hardware. The artistic lessons were about restraint. The original cover works because it is almost empty — black space, one beam, one prism, one rainbow — and the LED version only looked right once I stopped adding effects and let it be simple.",
          "It also changed how I think about price tags. A $155 product became a $20 weekend build once I understood what was inside it. That habit of asking what something is really made of now shapes how I approach every hardware project, and it is the reason the prism became the visual theme of this whole website.",
        ],
      },
    ],
    images: [],
    updated: "2026-11-15",
  },
  {
    slug: "sms-water-pump-esp32-sim800l",
    title: "SMS-Controlled Smart Water Pump",
    shortTitle: "SMS Water Pump",
    kicker: "IoT for farming · built in high school",
    summary:
      "Farmers switch their field's water pump on or off — and check soil moisture — by sending an SMS from any basic phone. No internet, no smartphone.",
    description:
      "An ESP32 and SIM800L GSM system that lets farmers in rural Nepal control a water pump and read soil moisture by SMS from any basic phone, without internet.",
    keywords: [
      "SMS water pump ESP32 SIM800L",
      "SMS controlled irrigation",
      "GSM pump controller",
      "smart irrigation Nepal",
      "soil moisture sensor SMS",
    ],
    accent: "#34c759",
    schemaType: "CreativeWork",
    world: "farm",
    facts: [
      { label: "Controller", value: "ESP32" },
      { label: "Link", value: "SIM800L GSM (SMS)" },
      { label: "Needs internet", value: "No" },
      { label: "Built", value: "Grade 11 · 1st place, science exhibition" }, // VERIFY
    ],
    hardware: [
      { part: "ESP32", role: "Main controller: reads SMS commands, the sensor, and drives the relay" },
      { part: "SIM800L GSM module", role: "Receives and sends SMS over the 2G mobile network" },
      { part: "Soil moisture sensor", role: "Measures how wet the soil is at the roots" },
      { part: "Relay module", role: "Lets the low-voltage ESP32 safely switch the pump's power" },
      { part: "Water pump", role: "The load being controlled" },
    ],
    diagram: {
      caption: "From a text message to running water, and back again as a status reply.",
      stages: [
        { label: "Farmer", items: ["Any basic phone", "SMS: PUMP ON"] },
        { label: "Network", items: ["2G GSM tower"] },
        { label: "Modem", items: ["SIM800L"] },
        { label: "Controller", items: ["ESP32", "Soil moisture sensor"] },
        { label: "Switch", items: ["Relay"] },
        { label: "Field", items: ["Water pump"] },
      ],
    },
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "In rural Nepal a farmer's field is often a long walk from home, up or down terraced hillsides. The water pump that irrigates it sits at the field. Turning it on means walking there; turning it off means walking there again, or waiting beside it. If the farmer misjudges the time, the field is either under-watered or flooded, and electricity and water are wasted.",
          "Most smart irrigation products assume things that are not there: Wi-Fi at the field, a mobile data plan, a smartphone and an app. What nearly every farmer does have is a basic keypad phone and a 2G signal. I built this project in high school around that reality. If a farmer can send a text message, they can run their pump.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "The controller is an ESP32 wired to a SIM800L GSM module with its own SIM card, which gives the pump a phone number. The farmer sends a plain text message such as PUMP ON to that number. The SIM800L receives the message and hands it to the ESP32 over a serial connection, the ESP32 reads the text, and if it matches a known command it switches a relay. The relay is the bridge between the small, low-voltage electronics and the pump's power line: the ESP32 never touches the pump's supply directly.",
          "PUMP OFF does the reverse. A third command asks for the state of the field. A soil moisture sensor pushed into the ground near the roots is read by the ESP32, and the reading goes back to the farmer as a reply SMS. So before deciding whether the walk — or even the watering — is necessary, the farmer can ask the field how wet it is and get the answer on the same basic phone.",
          "Nothing in this chain uses the internet. There is no server, no app and no account. SMS travels over the oldest and most widely available part of the mobile network, which is exactly the part that reaches the hills.",
        ],
      },
      {
        heading: "Design decisions",
        paragraphs: [
          "Choosing SMS over an app was the most important decision, and it was a decision about people rather than technology. An app would have been easier to demo and harder to use for the person the system is for. A text message needs no installation, no login and no literacy in smartphone interfaces.",
          "Sending a confirmation back matters just as much as receiving the command. A farmer who is a kilometre away cannot see or hear the pump, so every command is answered: the system reports what it did, and the moisture reading tells them whether it is working. Remote control without feedback is just hope.",
          "On the hardware side, the SIM800L is the demanding component. It draws short, heavy bursts of current when it talks to the tower, and if the supply sags the module resets and drops off the network. Giving it a stable supply of its own, separate from the ESP32's regulator, is the difference between a system that works on the bench and one that works for days.",
        ],
      },
      {
        heading: "Results",
        paragraphs: [
          "The finished prototype did what it set out to do: a text message from an ordinary phone started and stopped a real pump, and a status request returned the soil moisture. It was shown at my school's science exhibition in grade 11, where it took first place.", // VERIFY
          "More important to me than the prize was watching people understand it instantly. Nobody needed the project explained once they saw a keypad phone send two words and water start to flow.",
        ],
      },
      {
        heading: "What I learned",
        paragraphs: [
          "This was the project that taught me to design for the constraints of the user instead of the capabilities of the hardware. The ESP32 has Wi-Fi and Bluetooth built in, and I used neither, because the field has neither.",
          "It also taught me the unglamorous parts of embedded work: power budgeting, parsing messy text from a modem, and making sure a system fails into a safe state — pump off — when something goes wrong. The natural next steps are restricting commands to the owner's phone number, an automatic cut-off when the soil is wet enough, and a weatherproof enclosure so it can live in a real field through the monsoon.",
        ],
      },
    ],
    images: [],
    updated: "2026-11-15",
  },
  {
    slug: "bus-accident-detection-system-nepal",
    title: "Bus Accident Detection & Rescue Alert System",
    shortTitle: "Bus Accident Alert",
    kicker: "Road safety · ESP32 + GPS + GSM",
    summary:
      "A module for buses on Nepal's mountain roads. When an accident is detected it alerts the rescue team instantly, and their dashboard shows the bus's live location on Google Maps.",
    description:
      "An ESP32, GPS and SIM800L module that detects bus accidents on Nepal's mountain roads and instantly sends the live location to a rescue dashboard on Google Maps.",
    keywords: [
      "bus accident detection system Nepal",
      "accident alert system ESP32 GPS SIM800L",
      "vehicle accident detection IoT",
      "rescue alert system",
      "GPS tracking Google Maps dashboard",
    ],
    accent: "#ff453a",
    schemaType: "CreativeWork",
    world: "road",
    facts: [
      { label: "Controller", value: "ESP32" },
      { label: "Location", value: "GPS module" },
      { label: "Alert link", value: "SIM800L GSM" },
      { label: "Prototype", value: "Robotic car · Grade 12, 1st place" }, // VERIFY
    ],
    hardware: [
      { part: "ESP32", role: "Main controller: reads sensors, decides when to raise an alert" },
      { part: "GPS module", role: "Provides the vehicle's latitude and longitude" },
      { part: "SIM800L GSM module", role: "Sends the alert over the mobile network" },
      { part: "Ultrasonic sensors", role: "Measure distance to obstacles around the vehicle" },
      { part: "Robotic car chassis", role: "Motors, driver and battery — the stand-in for a bus" },
    ],
    diagram: {
      caption: "From impact to rescue: the alert path of the accident detection module.",
      stages: [
        { label: "On the bus", items: ["Ultrasonic sensors", "GPS module"] },
        { label: "Controller", items: ["ESP32", "Accident logic"] },
        { label: "Uplink", items: ["SIM800L", "Mobile network"] },
        { label: "Rescue team", items: ["Alert received", "Dashboard"] },
        { label: "Map", items: ["Live location on Google Maps"] },
      ],
    },
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "Nepal's long-distance buses travel narrow roads cut into steep hillsides, often at night and often far from the nearest town. When a bus leaves the road, the crash is frequently not seen by anyone. Passengers may be injured or unconscious, phones are lost or without signal, and the accident goes unnoticed until another vehicle happens to pass and someone looks down.",
          "In an emergency the first hour matters most, and on these roads that hour is routinely lost before anybody even knows there is something to respond to. Rescue teams then face a second problem: they are told roughly which stretch of highway, not where. I wanted to remove both delays — the delay in knowing, and the delay in finding.",
        ],
      },
      {
        heading: "The idea",
        paragraphs: [
          "The system is a self-contained module that rides on the bus. It does not depend on the driver or passengers doing anything after a crash. It watches the vehicle continuously, and the moment it detects an accident it contacts the rescue team by itself, sending the exact position of the bus. On the rescue side, a dashboard receives the alert and shows that position on Google Maps, so responders can navigate straight to it.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "An ESP32 sits at the centre. A GPS module feeds it a steady stream of coordinates, so the controller always knows where the vehicle is. Ultrasonic sensors measure the distance to whatever is around the vehicle by timing echoes of sound pulses, giving the ESP32 a constant picture of obstacles and how fast they are closing in.", // VERIFY
          "When the readings indicate an accident, the ESP32 takes the most recent GPS fix and hands it to a SIM800L GSM module, which sends the alert out over the mobile network. GSM was chosen for the same reason as in my water pump project: basic cellular coverage follows the highways far more reliably than mobile data does.", // VERIFY
          "The rescue team's dashboard is the other half of the system. It displays the incoming alert together with the bus's live location plotted on Google Maps. Instead of a phone call describing a bend somewhere after a certain village, responders get a pin on a map.",
        ],
      },
      {
        heading: "Prototyping it as a robotic car",
        paragraphs: [
          "I could not test on a real bus, so I built the system into a robotic car. The car carries the full stack — ESP32, GPS, SIM800L and ultrasonic sensors — on a motorised chassis, which let me drive it, trigger accident conditions safely on a table-top scale, and watch the alert arrive on the dashboard with a location attached.",
          "Building the vehicle as well as the module forced me to solve integration problems that a bench test would have hidden: several serial devices sharing one controller, motors injecting electrical noise into sensor readings, and a GSM module that needs clean power while everything else is drawing from the same battery. The prototype was presented at my school's science exhibition in grade 12 and won first place.", // VERIFY
        ],
      },
      {
        heading: "What I learned",
        paragraphs: [
          "The hardest part of an accident detector is not sending the alert, it is deciding when to. A system that cries wolf will be ignored, and a system that stays silent after a real crash is worse than none. Working through that trade-off taught me to think in terms of false positives and false negatives rather than simply whether the code runs.",
          "I also learned how much a location is worth. The alert itself is a few bytes. What makes it useful is that it arrives with coordinates and lands on a map that a rescue team can act on immediately.",
        ],
      },
      {
        heading: "Where it goes next",
        paragraphs: [
          "For a real bus, I would add an accelerometer and gyroscope so the module can recognise the signature of an impact or rollover directly, keep ultrasonic sensing for collision warning, and give the unit its own backup battery so it survives the loss of vehicle power. The principle would stay the same: the bus should be able to call for help when no one on board can.",
        ],
      },
    ],
    images: [],
    updated: "2026-11-15",
  },
  {
    slug: "short-form-clipping",
    title: "Short-Form Content & Clipping",
    shortTitle: "Clipping",
    kicker: "Video · TikTok, Shorts, Reels",
    summary:
      "I cut long-form video into short clips built to hold attention on TikTok, YouTube Shorts and Instagram Reels — edited in Premiere Pro, built like a system.",
    description:
      "Manit Dangal is a short-form video clipper and editor for TikTok, YouTube Shorts and Instagram Reels, cutting long-form content into clips in Premiere Pro.",
    keywords: [
      "video clipper",
      "short-form video editor",
      "TikTok clipping",
      "YouTube Shorts editor",
      "Instagram Reels editor Nepal",
    ],
    accent: "#ff9f0a",
    schemaType: "CreativeWork",
    world: "phones",
    facts: [
      { label: "Formats", value: "TikTok · Shorts · Reels" },
      { label: "Aspect", value: "9:16 vertical" },
      { label: "Editor", value: "Premiere Pro" },
      { label: "Role", value: "Clipper & editor" },
    ],
    links: [
      { label: "TikTok @manit.exe", href: "https://www.tiktok.com/@manit.exe" },
      { label: "YouTube @manitexplains", href: "https://www.youtube.com/@manitexplains" },
      { label: "Instagram @manit.exe", href: "https://www.instagram.com/manit.exe" },
    ],
    diagram: {
      caption: "The clipping pipeline, from a long video to three platforms.",
      stages: [
        { label: "Source", items: ["Long-form video", "Stream or podcast"] },
        { label: "Select", items: ["Find the moment", "Pick the hook"] },
        { label: "Edit", items: ["Reframe to 9:16", "Captions", "Pacing & sound"] },
        { label: "Export", items: ["Platform-ready file"] },
        { label: "Publish", items: ["TikTok", "YouTube Shorts", "Instagram Reels"] },
      ],
    },
    sections: [
      {
        heading: "What a clipper does",
        paragraphs: [
          "Most of the best moments on the internet are buried. They sit forty minutes into a podcast, two hours into a live stream or halfway through a lecture, where almost nobody will ever find them. A clipper's job is to find those moments, cut them out, and rebuild them as short vertical videos that make sense on their own and stop a thumb from scrolling.",
          "I do this for TikTok, YouTube Shorts and Instagram Reels. It is the artist half of my tagline — builder by logic, artist by instinct — but I approach it the same way I approach a circuit or a backend: as a system with inputs, constraints and a measurable output.",
        ],
      },
      {
        heading: "Finding the moment",
        paragraphs: [
          "Clipping starts with watching, not editing. Out of an hour of footage there may be three moments worth publishing, and choosing them is most of the skill. I look for a complete thought that can stand without its context: a claim and its payoff, a question and its answer, a setup and its punchline. If a viewer needs the previous ten minutes to understand it, it is not a clip.",
          "Then comes the hook. On short-form platforms the decision to stay or swipe is made in roughly the first second or two, so the clip has to open on its strongest line or image. Very often that means restructuring the moment: starting on the reaction, then cutting back to what caused it.",
        ],
      },
      {
        heading: "The edit",
        paragraphs: [
          "I edit in Adobe Premiere Pro. Horizontal footage is reframed to a 9:16 vertical canvas, which is rarely just a crop: the frame has to follow whoever is speaking, and two-person conversations often need to be stacked or cut between so that faces stay large on a phone screen.",
          "Captions are added because a large share of short-form video is watched with the sound off, and because moving text gives the eye something to hold. I time them to the rhythm of speech and emphasise the words that carry the meaning, instead of dumping full sentences on screen.",
          "Pacing is where the instinct comes in. Dead air is removed, pauses are tightened to a few frames, and zooms, cuts and sound are placed to reset attention before it drifts. The aim is that the viewer never gets a natural exit point until the clip is over — and that the ending is clean enough to loop.",
        ],
      },
      {
        heading: "Three platforms, three audiences",
        paragraphs: [
          "The same clip does not perform identically everywhere. TikTok, Shorts and Reels differ in how they surface videos, what lengths they favour and how their audiences behave, so each upload gets its own title, caption and sometimes its own cut. Safe zones matter too: every app covers a different part of the frame with buttons and text, and a caption placed carelessly ends up hidden behind the interface.",
        ],
      },
      {
        heading: "Where building meets editing",
        paragraphs: [
          "Being a programmer changes how I edit. I use AI tools to speed up the mechanical parts — transcribing, searching long recordings for candidate moments, generating first-pass captions — so that my time goes into judgement rather than typing. I treat retention graphs like logs: when viewers drop off at a particular second, that is a bug report, and the next clip is the fix.",
          "Clipping has also made me a better builder. It trains the habit of cutting everything that does not serve the viewer, which is exactly what good interface and API design require. And it keeps me honest about attention: whether it is a video or a website, nobody owes you their next second.",
        ],
      },
      {
        heading: "Work with me",
        paragraphs: [
          "If you are a creator, streamer or podcaster with long-form content and no time to cut it down, that is the work I do. The best way to judge it is to watch it: my TikTok, YouTube and Instagram channels are linked on this page, and the contact section of this site reaches me directly.",
        ],
      },
    ],
    images: [],
    updated: "2026-11-15",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const wordCount = (p: Project) =>
  p.sections
    .flatMap((s) => [s.heading, ...s.paragraphs])
    .join(" ")
    .split(/\s+/).length;
