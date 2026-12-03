/**
 * Adds venues and players for football, hockey, kabaddi, badminton and tennis
 * so every sport has the same depth of content as cricket.
 *
 * Safe to run more than once (everything is an upsert).
 *   npm run seed:venues
 *
 * Upcoming fixtures are sample data and are labelled as such on the site.
 * Photos are left empty (the site falls back to a generic stadium image);
 * add real photos via Cloudinary when you have them.
 */
import { PrismaClient, Prisma } from "@prisma/client";
import * as dotenv from "dotenv";

dotenv.config();
const prisma = new PrismaClient();

const SPORTS = [
  { id: "cricket", name: "Cricket", description: "The most popular sport in India, played in iconic stadiums across the country.", icon: "Trophy" },
  { id: "football", name: "Football", description: "Widely followed sport with a massive fan base in states like West Bengal and Kerala.", icon: "Activity" },
  { id: "kabaddi", name: "Kabaddi", description: "An ancient Indian contact sport that has gained massive popularity through the Pro Kabaddi League.", icon: "Shield" },
  { id: "badminton", name: "Badminton", description: "Lightning reflexes and elegant athleticism on the court.", icon: "Star" },
  { id: "tennis", name: "Tennis", description: "A legacy of doubles dominance and individual gritty battles.", icon: "Target" },
  { id: "hockey", name: "Hockey", description: "The golden legacy of Indian wizardry on the turf.", icon: "Award" },
];

type Venue = {
  id: string;
  name: string;
  city: string;
  state: string;
  capacity: number;
  builtYear: number;
  description: string;
  latitude: number;
  longitude: number;
  sports: string[];
  historyTimeline: { year: number; title: string; event: string; type: "milestone" | "match" }[];
  tournaments: { name: string; year: number; winner: string }[];
  upcomingMatches: { teams: string; date: string; tournament: string }[];
};

const VENUES: Venue[] = [
  // ── Football ──────────────────────────────────────────────────────────
  {
    id: "jln-kochi",
    name: "Jawaharlal Nehru International Stadium",
    city: "Kochi",
    state: "Kerala",
    capacity: 41000,
    builtYear: 1996,
    description:
      "Kaloor's multi-purpose stadium and the home of Kerala Blasters FC, known for one of the loudest and most colourful crowds in Indian football.",
    latitude: 9.9971,
    longitude: 76.3009,
    sports: ["football"],
    historyTimeline: [
      { year: 1996, title: "Kaloor Opens", event: "The stadium opens in Kaloor as a multi-purpose venue for football and cricket.", type: "milestone" },
      { year: 2014, title: "The Yellow Army Arrives", event: "Kerala Blasters play their first Indian Super League home season, drawing huge crowds.", type: "milestone" },
      { year: 2017, title: "FIFA U-17 World Cup", event: "Hosts group and knockout matches of the FIFA U-17 World Cup held in India.", type: "match" },
    ],
    tournaments: [{ name: "FIFA U-17 World Cup (host city)", year: 2017, winner: "England" }],
    upcomingMatches: [
      { teams: "Kerala Blasters vs Mohun Bagan Super Giant", date: "2027-01-17", tournament: "Indian Super League" },
      { teams: "Kerala Blasters vs Bengaluru FC", date: "2027-02-07", tournament: "Indian Super League" },
    ],
  },
  {
    id: "fatorda",
    name: "Fatorda Stadium",
    city: "Margao",
    state: "Goa",
    capacity: 19000,
    builtYear: 1989,
    description:
      "Officially the Pandit Jawaharlal Nehru Stadium, Fatorda is the home of FC Goa and the heart of football in India's most football-mad state.",
    latitude: 15.2887,
    longitude: 73.9629,
    sports: ["football"],
    historyTimeline: [
      { year: 1989, title: "Built in Margao", event: "The stadium opens in Fatorda, Margao, as Goa's main football venue.", type: "milestone" },
      { year: 2017, title: "FIFA U-17 World Cup", event: "Hosts FIFA U-17 World Cup matches as one of the tournament's six venues.", type: "match" },
      { year: 2021, title: "ISL Final in the Bubble", event: "Hosts the 2020–21 Indian Super League final, played behind closed doors in Goa's bio-secure bubble.", type: "match" },
    ],
    tournaments: [{ name: "Indian Super League final", year: 2021, winner: "Mumbai City FC" }],
    upcomingMatches: [{ teams: "FC Goa vs Mumbai City FC", date: "2027-01-24", tournament: "Indian Super League" }],
  },

  // ── Hockey ────────────────────────────────────────────────────────────
  {
    id: "birsa-munda",
    name: "Birsa Munda International Hockey Stadium",
    city: "Rourkela",
    state: "Odisha",
    capacity: 21000,
    builtYear: 2023,
    description:
      "Built for the 2023 Men's Hockey World Cup, Rourkela's stadium is one of the largest seated hockey venues in the world, in the heart of India's hockey nursery.",
    latitude: 22.25,
    longitude: 84.88,
    sports: ["hockey"],
    historyTimeline: [
      { year: 2023, title: "World Cup Opening", event: "Inaugurated in January 2023 and co-hosts the Men's Hockey World Cup with Bhubaneswar.", type: "milestone" },
      { year: 2024, title: "FIH Pro League", event: "India play FIH Pro League home matches in front of packed Rourkela crowds.", type: "match" },
    ],
    tournaments: [{ name: "Men's Hockey World Cup (co-host)", year: 2023, winner: "Germany" }],
    upcomingMatches: [{ teams: "India vs Netherlands", date: "2027-02-12", tournament: "FIH Pro League" }],
  },
  {
    id: "dhyan-chand",
    name: "Major Dhyan Chand National Stadium",
    city: "New Delhi",
    state: "Delhi",
    capacity: 16200,
    builtYear: 1933,
    description:
      "Named after India's greatest hockey player, the National Stadium near India Gate hosted the first Asian Games and remains Delhi's home of hockey.",
    latitude: 28.6096,
    longitude: 77.237,
    sports: ["hockey"],
    historyTimeline: [
      { year: 1933, title: "Irwin Amphitheatre", event: "Built as the Irwin Amphitheatre, one of Delhi's earliest sports arenas.", type: "milestone" },
      { year: 1951, title: "First Asian Games", event: "The main venue of the inaugural Asian Games.", type: "milestone" },
      { year: 2010, title: "Hockey World Cup & Commonwealth Games", event: "Rebuilt as a modern hockey stadium for the Men's Hockey World Cup and the Commonwealth Games.", type: "match" },
    ],
    tournaments: [
      { name: "Men's Hockey World Cup", year: 2010, winner: "Australia" },
      { name: "Commonwealth Games men's hockey", year: 2010, winner: "Australia" },
    ],
    upcomingMatches: [{ teams: "Delhi SG Pipers vs Hyderabad Toofans", date: "2027-01-10", tournament: "Hockey India League" }],
  },

  // ── Kabaddi ───────────────────────────────────────────────────────────
  {
    id: "thyagaraj",
    name: "Thyagaraj Sports Complex",
    city: "New Delhi",
    state: "Delhi",
    capacity: 4500,
    builtYear: 2010,
    description:
      "An indoor arena built for the 2010 Commonwealth Games that has since hosted Pro Kabaddi League matches for Dabang Delhi K.C.",
    latitude: 28.577,
    longitude: 77.205,
    sports: ["kabaddi"],
    historyTimeline: [
      { year: 2010, title: "Commonwealth Games", event: "Opens as the netball venue of the 2010 Commonwealth Games.", type: "milestone" },
      { year: 2014, title: "Kabaddi Comes Home", event: "Hosts the Delhi leg of the Pro Kabaddi League as the league brings kabaddi to prime time.", type: "match" },
    ],
    tournaments: [{ name: "Commonwealth Games netball", year: 2010, winner: "New Zealand" }],
    upcomingMatches: [{ teams: "Dabang Delhi K.C. vs Puneri Paltan", date: "2026-12-20", tournament: "Pro Kabaddi League" }],
  },
  {
    id: "gachibowli-indoor",
    name: "Gachibowli Indoor Stadium",
    city: "Hyderabad",
    state: "Telangana",
    capacity: 5000,
    builtYear: 2003,
    description:
      "Hyderabad's indoor arena, home of the Telugu Titans in the Pro Kabaddi League and host of the 2009 BWF World Championships.",
    latitude: 17.4448,
    longitude: 78.3433,
    sports: ["kabaddi", "badminton"],
    historyTimeline: [
      { year: 2003, title: "Afro-Asian Games", event: "Built for the 2003 Afro-Asian Games in Hyderabad.", type: "milestone" },
      { year: 2009, title: "BWF World Championships", event: "Hosts badminton's World Championships, the first held in India.", type: "match" },
      { year: 2014, title: "Telugu Titans", event: "Becomes the home of the Telugu Titans in the first season of the Pro Kabaddi League.", type: "milestone" },
    ],
    tournaments: [{ name: "BWF World Championships – men's singles", year: 2009, winner: "Lin Dan" }],
    upcomingMatches: [{ teams: "Telugu Titans vs Bengaluru Bulls", date: "2026-12-14", tournament: "Pro Kabaddi League" }],
  },

  // ── Tennis ────────────────────────────────────────────────────────────
  {
    id: "sdat-chennai",
    name: "SDAT Tennis Stadium",
    city: "Chennai",
    state: "Tamil Nadu",
    capacity: 6000,
    builtYear: 1995,
    description:
      "The Nungambakkam tennis stadium that was home to India's only ATP tour event for two decades and later welcomed the WTA Chennai Open.",
    latitude: 13.0614,
    longitude: 80.2433,
    sports: ["tennis"],
    historyTimeline: [
      { year: 1995, title: "Nungambakkam Courts", event: "The stadium opens as Tamil Nadu's main tennis venue.", type: "milestone" },
      { year: 1997, title: "ATP Tour Arrives", event: "Becomes home of the Chennai Open, India's ATP tour event, until 2017.", type: "milestone" },
      { year: 2022, title: "WTA Chennai Open", event: "Women's tour tennis returns to India with the WTA Chennai Open.", type: "match" },
    ],
    tournaments: [{ name: "WTA Chennai Open", year: 2022, winner: "Linda Fruhvirtová" }],
    upcomingMatches: [{ teams: "Chennai Open – Finals Day", date: "2027-02-07", tournament: "ATP Challenger" }],
  },
];

type NewPlayer = {
  id: string;
  name: string;
  sportId: string;
  bio: string;
  careerTimeline: { year: number; event: string }[];
  stats: { label: string; value: string }[];
  achievements: string[];
  stadiums: string[];
};

const PLAYERS: NewPlayer[] = [
  {
    id: "pardeep-narwal",
    name: "Pardeep Narwal",
    sportId: "kabaddi",
    bio: "The 'Dubki King' of kabaddi, Pardeep Narwal is the Pro Kabaddi League's most prolific raider. His trademark dubki — ducking under a wall of defenders — powered Patna Pirates to three consecutive titles.",
    careerTimeline: [
      { year: 2016, event: "Wins the first of three straight PKL titles with Patna Pirates." },
      { year: 2017, event: "Scores a record 369 raid points in a single PKL season." },
      { year: 2019, event: "Becomes the first player to reach 1,000 raid points in the PKL." },
    ],
    stats: [
      { label: "PKL Titles", value: "3" },
      { label: "Raid Points in a Season", value: "369" },
      { label: "PKL Raid Points", value: "1,500+" },
    ],
    achievements: ["3× Pro Kabaddi League champion", "Record 369 raid points in one season"],
    stadiums: ["thyagaraj", "gachibowli-indoor"],
  },
  {
    id: "pawan-sehrawat",
    name: "Pawan Sehrawat",
    sportId: "kabaddi",
    bio: "An explosive raider known as the 'Hi-Flyer', Pawan Sehrawat led Bengaluru Bulls to the PKL title and captained India to Asian Games gold.",
    careerTimeline: [
      { year: 2018, event: "Wins the Pro Kabaddi League with Bengaluru Bulls and is named Most Valuable Player." },
      { year: 2023, event: "Captains India to the kabaddi gold medal at the Hangzhou Asian Games." },
    ],
    stats: [
      { label: "Asian Games Gold", value: "1 (captain)" },
      { label: "PKL Titles", value: "1" },
      { label: "PKL Raid Points", value: "1,000+" },
    ],
    achievements: ["Asian Games gold (captain)", "PKL champion and MVP"],
    stadiums: ["thyagaraj", "gachibowli-indoor"],
  },
  {
    id: "anup-kumar",
    name: "Anup Kumar",
    sportId: "kabaddi",
    bio: "'Captain Cool' of Indian kabaddi, Anup Kumar led India to the 2016 Kabaddi World Cup and U Mumba to the Pro Kabaddi League title with calm, clever raiding.",
    careerTimeline: [
      { year: 2010, event: "Wins Asian Games gold with India." },
      { year: 2014, event: "Wins a second Asian Games gold." },
      { year: 2015, event: "Captains U Mumba to the Pro Kabaddi League title." },
      { year: 2016, event: "Captains India to victory at the Kabaddi World Cup." },
    ],
    stats: [
      { label: "Asian Games Gold", value: "2" },
      { label: "World Cup", value: "2016 (captain)" },
      { label: "PKL Titles", value: "1" },
    ],
    achievements: ["Arjuna Award", "Kabaddi World Cup winning captain"],
    stadiums: ["thyagaraj"],
  },
  {
    id: "sania-mirza",
    name: "Sania Mirza",
    sportId: "tennis",
    bio: "India's most successful woman tennis player, Sania Mirza won six Grand Slam titles and reached world No. 1 in doubles, inspiring a generation of Indian players.",
    careerTimeline: [
      { year: 2009, event: "Wins her first Grand Slam title, the Australian Open mixed doubles." },
      { year: 2015, event: "Becomes world No. 1 in doubles and wins Wimbledon and the US Open with Martina Hingis." },
      { year: 2016, event: "Wins the Australian Open women's doubles." },
      { year: 2023, event: "Retires from professional tennis." },
    ],
    stats: [
      { label: "Grand Slam Titles", value: "6" },
      { label: "Doubles Ranking", value: "World No. 1" },
      { label: "WTA Titles", value: "40+" },
    ],
    achievements: ["Padma Bhushan", "Khel Ratna", "6 Grand Slam titles"],
    stadiums: [],
  },
  {
    id: "rohan-bopanna",
    name: "Rohan Bopanna",
    sportId: "tennis",
    bio: "A doubles specialist with a booming serve, Rohan Bopanna became the oldest first-time world No. 1 when he won the 2024 Australian Open at 43.",
    careerTimeline: [
      { year: 2017, event: "Wins the French Open mixed doubles, his first Grand Slam title." },
      { year: 2017, event: "Wins the Chennai Open doubles title in front of a home crowd." },
      { year: 2024, event: "Wins the Australian Open men's doubles and becomes world No. 1 at 43." },
    ],
    stats: [
      { label: "Grand Slam Titles", value: "2" },
      { label: "Doubles Ranking", value: "World No. 1" },
      { label: "Age at No. 1", value: "43" },
    ],
    achievements: ["Padma Shri", "Australian Open men's doubles champion"],
    stadiums: ["sdat-chennai"],
  },
  {
    id: "pr-sreejesh",
    name: "PR Sreejesh",
    sportId: "hockey",
    bio: "The 'Wall of India', goalkeeper PR Sreejesh anchored India's defence for nearly two decades and won back-to-back Olympic bronze medals.",
    careerTimeline: [
      { year: 2021, event: "Wins Olympic bronze in Tokyo, India's first hockey medal in 41 years." },
      { year: 2024, event: "Wins a second Olympic bronze in Paris and retires from international hockey." },
    ],
    stats: [
      { label: "Olympic Medals", value: "2 bronze" },
      { label: "International Caps", value: "300+" },
      { label: "Position", value: "Goalkeeper" },
    ],
    achievements: ["Khel Ratna", "World Games Athlete of the Year"],
    stadiums: ["kalinga", "birsa-munda"],
  },
  {
    id: "harmanpreet-singh",
    name: "Harmanpreet Singh",
    sportId: "hockey",
    bio: "India's captain and one of the world's deadliest drag-flickers, Harmanpreet Singh finished as top scorer as India won bronze at the Paris Olympics.",
    careerTimeline: [
      { year: 2021, event: "Wins Olympic bronze in Tokyo." },
      { year: 2023, event: "Captains India at the home Hockey World Cup in Odisha." },
      { year: 2024, event: "Top scorer at the Paris Olympics as India win a second straight bronze." },
    ],
    stats: [
      { label: "Olympic Medals", value: "2 bronze" },
      { label: "Paris 2024 Goals", value: "10" },
      { label: "Role", value: "Captain, drag-flicker" },
    ],
    achievements: ["FIH Player of the Year", "Olympic bronze medallist"],
    stadiums: ["kalinga", "birsa-munda"],
  },
  {
    id: "kidambi-srikanth",
    name: "Kidambi Srikanth",
    sportId: "badminton",
    bio: "Kidambi Srikanth became the first Indian man to reach world No. 1 in badminton and the first to reach a World Championships final.",
    careerTimeline: [
      { year: 2017, event: "Wins four Superseries titles in a single season." },
      { year: 2018, event: "Reaches world No. 1 in men's singles." },
      { year: 2021, event: "Wins silver at the World Championships." },
      { year: 2022, event: "Part of India's historic Thomas Cup-winning team." },
    ],
    stats: [
      { label: "Best Ranking", value: "World No. 1" },
      { label: "World Championships", value: "Silver" },
      { label: "Thomas Cup", value: "2022" },
    ],
    achievements: ["Padma Shri", "Thomas Cup champion"],
    stadiums: ["gachibowli-indoor"],
  },
  {
    id: "gurpreet-singh-sandhu",
    name: "Gurpreet Singh Sandhu",
    sportId: "football",
    bio: "India's first-choice goalkeeper for a decade, Gurpreet Singh Sandhu was the first Indian to play in a top-tier European league, with Stabæk in Norway.",
    careerTimeline: [
      { year: 2016, event: "Makes his debut for Stabæk in Norway's top division." },
      { year: 2019, event: "Wins the Indian Super League with Bengaluru FC." },
    ],
    stats: [
      { label: "ISL Titles", value: "1" },
      { label: "Position", value: "Goalkeeper" },
      { label: "Europe", value: "Stabæk (Norway)" },
    ],
    achievements: ["Arjuna Award", "ISL champion"],
    stadiums: ["fatorda", "jln-kochi"],
  },
];

/** Existing players (matched by name) to link with the new venues */
const EXISTING_LINKS: { name: string; stadiums: string[] }[] = [
  { name: "Sunil Chhetri", stadiums: ["jln-kochi", "fatorda"] },
  { name: "Manpreet Singh", stadiums: ["birsa-munda", "dhyan-chand"] },
  { name: "PV Sindhu", stadiums: ["gachibowli-indoor"] },
  { name: "Saina Nehwal", stadiums: ["gachibowli-indoor"] },
  { name: "Leander Paes", stadiums: ["sdat-chennai"] },
];

async function main() {
  for (const sport of SPORTS) {
    await prisma.sport.upsert({ where: { id: sport.id }, update: {}, create: sport });
  }

  for (const v of VENUES) {
    const data = {
      name: v.name,
      city: v.city,
      state: v.state,
      capacity: v.capacity,
      builtYear: v.builtYear,
      description: v.description,
      latitude: v.latitude,
      longitude: v.longitude,
      historyTimeline: v.historyTimeline as Prisma.InputJsonValue,
      tournaments: v.tournaments as Prisma.InputJsonValue,
      upcomingMatches: v.upcomingMatches as Prisma.InputJsonValue,
    };
    const sportsPlayed = { connect: v.sports.map((id) => ({ id })) };
    await prisma.stadium.upsert({
      where: { id: v.id },
      update: { ...data, sportsPlayed },
      create: { id: v.id, ...data, galleryImages: [], sportsPlayed },
    });
    console.log(`✓ ${v.name}`);
  }

  // Only link stadiums that exist (older seeds used different ids for some venues)
  const existing = new Set((await prisma.stadium.findMany({ select: { id: true } })).map((s) => s.id));
  const connectStadiums = (ids: string[]) => ({ connect: ids.filter((id) => existing.has(id)).map((id) => ({ id })) });

  for (const p of PLAYERS) {
    const data = {
      name: p.name,
      sportId: p.sportId,
      country: "India",
      bio: p.bio,
      careerTimeline: p.careerTimeline as Prisma.InputJsonValue,
      stats: p.stats as Prisma.InputJsonValue,
      achievements: p.achievements as Prisma.InputJsonValue,
    };
    const stadiumsPlayed = connectStadiums(p.stadiums);
    await prisma.player.upsert({
      where: { id: p.id },
      update: { ...data, stadiumsPlayed },
      create: { id: p.id, ...data, stadiumsPlayed },
    });
    console.log(`✓ ${p.name}`);
  }

  for (const link of EXISTING_LINKS) {
    const player = await prisma.player.findFirst({ where: { name: { equals: link.name, mode: "insensitive" } }, select: { id: true } });
    if (!player) {
      console.log(`- skipped ${link.name} (not in database)`);
      continue;
    }
    await prisma.player.update({
      where: { id: player.id },
      data: { stadiumsPlayed: connectStadiums(link.stadiums) },
    });
    console.log(`✓ linked ${link.name}`);
  }

  console.log("Venue seeding finished.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
