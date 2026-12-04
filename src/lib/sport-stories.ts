/**
 * Story content for the 3D venue guide: why to take up each sport, its history
 * as places on a map, and legends' journeys. Coordinates are for map markers
 * (city level). Keyed by Sport.id, like SPORT_GUIDES in sports-data.ts.
 */

export type StoryStop = {
  year: string;
  title: string;
  text: string;
  place: string;
  lat: number;
  lng: number;
};

export type Legend = {
  name: string;
  role: string;
  summary: string;
  journey: StoryStop[];
};

export type WhyContent = {
  headline: string;
  intro: string;
  reasons: { icon: "heart" | "brain" | "users" | "trophy" | "zap" | "target"; title: string; text: string }[];
  start: string[];
};

export type SportStory = { why: WhyContent; history: StoryStop[]; legends: Legend[] };

const MUMBAI = { lat: 18.9389, lng: 72.8258 };
const LORDS = { lat: 51.5294, lng: -0.1727 };
const KOLKATA = { lat: 22.5726, lng: 88.3639 };
const LONDON = { lat: 51.5074, lng: -0.1278 };
const MELBOURNE = { lat: -37.8136, lng: 144.9631 };
const HYDERABAD = { lat: 17.385, lng: 78.4867 };
const BERLIN = { lat: 52.52, lng: 13.405 };

export const SPORT_STORIES: Record<string, SportStory> = {
  cricket: {
    why: {
      headline: "A game of patience, nerve and teamwork",
      intro: "Cricket rewards concentration as much as talent. One over can change a match, and every player gets a moment to make the difference.",
      reasons: [
        { icon: "brain", title: "Sharpens the mind", text: "Reading the bowler, setting a field, pacing a chase: cricket is a constant tactical puzzle." },
        { icon: "users", title: "Built on partnerships", text: "Batting partnerships and bowling plans teach you to trust and back your teammates." },
        { icon: "zap", title: "Speed, reflexes, stamina", text: "Sprinting between wickets, diving in the field and bowling spells build all-round fitness." },
        { icon: "trophy", title: "A clear pathway", text: "From school and club cricket to state teams and the IPL, India has a structured route for talent." },
      ],
      start: ["Join a local club or academy and play tennis-ball matches to start.", "Learn the basics: a straight bat, a repeatable bowling action, safe catching.", "Play school and district tournaments to get noticed by state associations."],
    },
    history: [
      { year: "1721", title: "First match in India", text: "British sailors play the first recorded game of cricket in India.", place: "Cambay (Khambhat), Gujarat", lat: 22.3167, lng: 72.6167 },
      { year: "1848", title: "Oriental Cricket Club", text: "The Parsi community founds the first Indian cricket club.", place: "Bombay", ...MUMBAI },
      { year: "1932", title: "Test debut", text: "India play their first Test match, against England at Lord's.", place: "Lord's, London", ...LORDS },
      { year: "1952", title: "First Test win", text: "India beat England in Madras for their first Test victory.", place: "Chepauk, Madras", lat: 13.0628, lng: 80.2793 },
      { year: "1983", title: "World champions", text: "Kapil Dev's team beat the West Indies to win the World Cup.", place: "Lord's, London", ...LORDS },
      { year: "2007", title: "T20 World Cup", text: "A young side led by MS Dhoni wins the first T20 World Cup.", place: "Johannesburg", lat: -26.1318, lng: 28.0574 },
      { year: "2008", title: "The IPL begins", text: "The Indian Premier League opens in Bengaluru and changes cricket's economics worldwide.", place: "Bengaluru", lat: 12.9788, lng: 77.5996 },
      { year: "2011", title: "World Cup at home", text: "Dhoni's six at the Wankhede wins India's second 50-over World Cup.", place: "Wankhede, Mumbai", ...MUMBAI },
      { year: "2024", title: "T20 world champions again", text: "India win the T20 World Cup final in Barbados.", place: "Bridgetown, Barbados", lat: 13.1047, lng: -59.6205 },
    ],
    legends: [
      {
        name: "Sachin Tendulkar",
        role: "Batter",
        summary: "24 years at the top and the first player to score 100 international centuries.",
        journey: [
          { year: "1980s", title: "Shivaji Park", text: "Learns the game under coach Ramakant Achrekar.", place: "Shivaji Park, Mumbai", lat: 19.0269, lng: 72.8383 },
          { year: "1989", title: "Test debut at 16", text: "Faces Pakistan's fast bowlers on his international debut.", place: "Karachi", lat: 24.8925, lng: 67.0791 },
          { year: "1998", title: "Desert Storm", text: "Back-to-back centuries against Australia in Sharjah.", place: "Sharjah", lat: 25.3317, lng: 55.4209 },
          { year: "2010", title: "First ODI double century", text: "Scores the first 200 in one-day international cricket.", place: "Gwalior", lat: 26.2183, lng: 78.1828 },
          { year: "2011", title: "World Cup winner", text: "Lifts the World Cup in his home city.", place: "Wankhede, Mumbai", ...MUMBAI },
          { year: "2012", title: "100th hundred", text: "Completes 100 international centuries.", place: "Mirpur, Dhaka", lat: 23.8069, lng: 90.3636 },
          { year: "2013", title: "Farewell", text: "Plays his 200th and final Test at the Wankhede.", place: "Wankhede, Mumbai", ...MUMBAI },
        ],
      },
      {
        name: "Kapil Dev",
        role: "All-rounder, captain",
        summary: "India's greatest fast-bowling all-rounder and the captain who won the 1983 World Cup.",
        journey: [
          { year: "1959", title: "Born in Chandigarh", text: "Grows up to become India's first great fast-bowling all-rounder.", place: "Chandigarh", lat: 30.7333, lng: 76.7794 },
          { year: "1978", title: "Test debut", text: "Debuts against Pakistan.", place: "Faisalabad", lat: 31.4187, lng: 73.0791 },
          { year: "1983", title: "175 not out", text: "Rescues India from 17 for 5 against Zimbabwe.", place: "Tunbridge Wells", lat: 51.1328, lng: 0.2634 },
          { year: "1983", title: "World Cup captain", text: "Leads India to the World Cup title.", place: "Lord's, London", ...LORDS },
          { year: "1994", title: "Wicket record", text: "Becomes the leading wicket-taker in Test history at the time.", place: "Ahmedabad", lat: 23.0917, lng: 72.5975 },
        ],
      },
      {
        name: "MS Dhoni",
        role: "Wicketkeeper, captain",
        summary: "The calmest finisher in the game and the only captain to win all three major ICC trophies.",
        journey: [
          { year: "1981", title: "Born in Ranchi", text: "Starts as a football goalkeeper before turning to cricket.", place: "Ranchi", lat: 23.3441, lng: 85.3096 },
          { year: "2001", title: "Kharagpur", text: "Works as a railway ticket collector while playing cricket.", place: "Kharagpur", lat: 22.346, lng: 87.232 },
          { year: "2005", title: "Breakthrough 148", text: "Smashes 148 against Pakistan in only his fifth ODI.", place: "Visakhapatnam", lat: 17.7972, lng: 83.3518 },
          { year: "2007", title: "T20 World Cup", text: "Captains India to the first T20 world title.", place: "Johannesburg", lat: -26.1318, lng: 28.0574 },
          { year: "2011", title: "The winning six", text: "Finishes the World Cup final with a six.", place: "Wankhede, Mumbai", ...MUMBAI },
          { year: "2013", title: "Champions Trophy", text: "Completes the set of ICC trophies as captain.", place: "Birmingham", lat: 52.4559, lng: -1.9025 },
        ],
      },
    ],
  },

  football: {
    why: {
      headline: "The world's game, and it's growing fast in India",
      intro: "All you need is a ball and some space. Football builds fitness, quick thinking and friendships, and the ISL has opened up professional careers in India.",
      reasons: [
        { icon: "heart", title: "Total fitness", text: "Running, sprinting and changing direction for 90 minutes builds stamina and strong legs." },
        { icon: "users", title: "Eleven as one", text: "Every goal comes from passing, movement and players covering for each other." },
        { icon: "brain", title: "Split-second decisions", text: "Pass, dribble or shoot: you read the game and decide in a heartbeat." },
        { icon: "trophy", title: "Real opportunities", text: "Club academies, the ISL and I-League, and youth national teams are scouting across India." },
      ],
      start: ["Play small-sided games (5-a-side) to get lots of touches on the ball.", "Join a club or school team that trains regularly with a coach.", "Look for club academy trials and state youth leagues."],
    },
    history: [
      { year: "1888", title: "Durand Cup", text: "One of the world's oldest football tournaments begins.", place: "Shimla", lat: 31.1048, lng: 77.1734 },
      { year: "1911", title: "Mohun Bagan's IFA Shield", text: "Mohun Bagan beat the East Yorkshire Regiment, the first Indian club to beat a British side in the final.", place: "Calcutta", ...KOLKATA },
      { year: "1948", title: "Olympic debut", text: "India play France at the London Olympics, many of the team barefoot.", place: "London", ...LONDON },
      { year: "1951", title: "Asian Games gold", text: "India win the first Asian Games football tournament.", place: "New Delhi", lat: 28.6096, lng: 77.237 },
      { year: "1956", title: "Olympic semi-final", text: "India finish fourth at the Melbourne Olympics; Neville D'Souza scores a hat-trick.", place: "Melbourne", ...MELBOURNE },
      { year: "1962", title: "Second Asian Games gold", text: "India beat South Korea in the final in Jakarta.", place: "Jakarta", lat: -6.2088, lng: 106.8456 },
      { year: "2014", title: "Indian Super League", text: "The ISL kicks off in front of a packed Salt Lake Stadium.", place: "Kolkata", ...KOLKATA },
      { year: "2017", title: "FIFA U-17 World Cup", text: "India host their first FIFA tournament, with the final in Kolkata.", place: "Kolkata", ...KOLKATA },
    ],
    legends: [
      {
        name: "Sunil Chhetri",
        role: "Forward, captain",
        summary: "India's record goalscorer and one of the top international scorers of his generation.",
        journey: [
          { year: "1984", title: "Born in Secunderabad", text: "Grows up in a football-loving army family.", place: "Secunderabad", lat: 17.4399, lng: 78.4983 },
          { year: "2002", title: "Mohun Bagan", text: "Starts his professional career in Kolkata.", place: "Kolkata", ...KOLKATA },
          { year: "2005", title: "India debut", text: "Scores on debut against Pakistan.", place: "Quetta", lat: 30.1798, lng: 66.975 },
          { year: "2010", title: "Kansas City", text: "Signs with Kansas City Wizards in Major League Soccer.", place: "Kansas City", lat: 39.0997, lng: -94.5786 },
          { year: "2012", title: "Sporting CP", text: "Joins Sporting CP's B team in Portugal.", place: "Lisbon", lat: 38.7223, lng: -9.1393 },
          { year: "2024", title: "Farewell", text: "Plays his last international match at Salt Lake Stadium.", place: "Kolkata", ...KOLKATA },
        ],
      },
      {
        name: "Bhaichung Bhutia",
        role: "Striker",
        summary: "'The Sikkimese Sniper', who took Indian football to Europe.",
        journey: [
          { year: "1976", title: "Born in Sikkim", text: "Grows up in the hills of Sikkim.", place: "Sikkim", lat: 27.33, lng: 88.61 },
          { year: "1993", title: "East Bengal", text: "Joins East Bengal as a teenager.", place: "Kolkata", ...KOLKATA },
          { year: "1999", title: "Bury FC", text: "Becomes the first Indian to play professional football in England.", place: "Bury, England", lat: 53.5933, lng: -2.2966 },
          { year: "2008", title: "AFC Challenge Cup", text: "Captains India to the title, earning a place at the Asian Cup.", place: "Hyderabad", ...HYDERABAD },
        ],
      },
      {
        name: "Chuni Goswami",
        role: "Forward, captain",
        summary: "Captain of India's 1962 Asian Games gold team, who also played first-class cricket.",
        journey: [
          { year: "1938", title: "Born in Kishoreganj", text: "Born in present-day Bangladesh, he moves to Calcutta as a boy.", place: "Kishoreganj", lat: 24.4449, lng: 90.7766 },
          { year: "1954", title: "Mohun Bagan", text: "Begins a career spent entirely at Mohun Bagan.", place: "Kolkata", ...KOLKATA },
          { year: "1962", title: "Asian Games gold", text: "Captains India to gold in Jakarta.", place: "Jakarta", lat: -6.2088, lng: 106.8456 },
        ],
      },
    ],
  },

  hockey: {
    why: {
      headline: "Speed, skill and India's richest sporting legacy",
      intro: "Hockey is fast, technical and thrilling. India's eight Olympic golds are a tradition you can be part of.",
      reasons: [
        { icon: "zap", title: "Lightning pace", text: "Sprints, quick passing and constant movement build speed and endurance." },
        { icon: "target", title: "Stick skills", text: "Dribbling, drag-flicks and deflections reward hours of practice." },
        { icon: "users", title: "Team rhythm", text: "Penalty corners and pressing only work when everyone moves together." },
        { icon: "trophy", title: "A proud tradition", text: "Odisha, Punjab and Jharkhand are hockey heartlands with academies and leagues." },
      ],
      start: ["Find a school or club with a turf and a coach.", "Practise basic stick work: push, hit, dribble and receive.", "Play inter-school and state tournaments organised under Hockey India."],
    },
    history: [
      { year: "1928", title: "First Olympic gold", text: "India win their first hockey gold, starting a long golden era.", place: "Amsterdam", lat: 52.3676, lng: 4.9041 },
      { year: "1932", title: "Los Angeles gold", text: "India beat the USA 24–1 on the way to a second gold.", place: "Los Angeles", lat: 34.0522, lng: -118.2437 },
      { year: "1936", title: "Berlin gold", text: "Dhyan Chand's team beat Germany 8–1 in the final.", place: "Berlin", ...BERLIN },
      { year: "1948", title: "Gold as a free nation", text: "India's first Olympic gold after independence.", place: "London", ...LONDON },
      { year: "1975", title: "World Cup", text: "India beat Pakistan in the final to win the World Cup.", place: "Kuala Lumpur", lat: 3.139, lng: 101.6869 },
      { year: "1980", title: "Eighth Olympic gold", text: "India win their eighth Olympic hockey gold.", place: "Moscow", lat: 55.7558, lng: 37.6173 },
      { year: "2021", title: "Tokyo bronze", text: "India end a 41-year wait for an Olympic hockey medal.", place: "Tokyo", lat: 35.6762, lng: 139.6503 },
      { year: "2023", title: "World Cup in Odisha", text: "Bhubaneswar and Rourkela host the Men's Hockey World Cup.", place: "Bhubaneswar", lat: 20.2961, lng: 85.8245 },
      { year: "2024", title: "Paris bronze", text: "Back-to-back Olympic bronze medals.", place: "Paris", lat: 48.8566, lng: 2.3522 },
    ],
    legends: [
      {
        name: "Major Dhyan Chand",
        role: "Centre forward",
        summary: "'The Wizard', three-time Olympic champion whose birthday is India's National Sports Day.",
        journey: [
          { year: "1905", title: "Born in Allahabad", text: "Later joins the army, where he learns the game.", place: "Prayagraj", lat: 25.4358, lng: 81.8463 },
          { year: "1928", title: "Amsterdam gold", text: "Top scorer as India win their first Olympic gold.", place: "Amsterdam", lat: 52.3676, lng: 4.9041 },
          { year: "1932", title: "Los Angeles gold", text: "A second Olympic gold.", place: "Los Angeles", lat: 34.0522, lng: -118.2437 },
          { year: "1936", title: "Berlin gold as captain", text: "Leads India to an 8–1 win over Germany in the final.", place: "Berlin", ...BERLIN },
          { year: "29 Aug", title: "National Sports Day", text: "His birthday is celebrated as India's National Sports Day.", place: "Jhansi, his home town", lat: 25.4484, lng: 78.5685 },
        ],
      },
      {
        name: "Balbir Singh Sr.",
        role: "Centre forward",
        summary: "Triple Olympic champion who holds the record for most goals in an Olympic final.",
        journey: [
          { year: "1948", title: "London gold", text: "Scores twice in the final against Great Britain.", place: "London", ...LONDON },
          { year: "1952", title: "Five in a final", text: "Scores five goals in the final against the Netherlands, still an Olympic record.", place: "Helsinki", lat: 60.1699, lng: 24.9384 },
          { year: "1956", title: "Melbourne gold as captain", text: "Leads India to a sixth straight Olympic gold.", place: "Melbourne", ...MELBOURNE },
          { year: "1975", title: "World Cup manager", text: "Manages the team that wins India's only World Cup.", place: "Kuala Lumpur", lat: 3.139, lng: 101.6869 },
        ],
      },
      {
        name: "PR Sreejesh",
        role: "Goalkeeper",
        summary: "'The Wall of India', goalkeeper for two Olympic bronze medals.",
        journey: [
          { year: "1988", title: "Born in Kerala", text: "Grows up in Ernakulam district, far from India's hockey heartlands.", place: "Kochi, Kerala", lat: 10.03, lng: 76.42 },
          { year: "2014", title: "Asian Games gold", text: "Saves two penalties in the shootout against Pakistan.", place: "Incheon", lat: 37.4563, lng: 126.7052 },
          { year: "2021", title: "Tokyo bronze", text: "His saves help India end a 41-year Olympic medal drought.", place: "Tokyo", lat: 35.6762, lng: 139.6503 },
          { year: "2024", title: "Paris bronze & farewell", text: "Wins a second bronze and retires from international hockey.", place: "Paris", lat: 48.8566, lng: 2.3522 },
        ],
      },
    ],
  },

  kabaddi: {
    why: {
      headline: "India's own sport: strength, breath and nerve",
      intro: "Kabaddi needs no equipment, just a marked court and courage. It builds strength, agility and tactical teamwork, and the Pro Kabaddi League has made it prime-time television.",
      reasons: [
        { icon: "zap", title: "Explosive fitness", text: "Raids and tackles build power, balance and quick feet." },
        { icon: "heart", title: "Breath control", text: "Raiders chant 'kabaddi' in a single breath, training the lungs and focus." },
        { icon: "users", title: "Seven as a chain", text: "Defenders hold hands and move together, so trust and timing matter most." },
        { icon: "trophy", title: "Indian and growing", text: "From village grounds to the PKL and Asian Games, there is a real path to the top." },
      ],
      start: ["Play on a soft mat or mud court with friends to learn raiding and holding.", "Join a local club or akhada that trains for district tournaments.", "Work on leg strength and breath control, the raider's two biggest weapons."],
    },
    history: [
      { year: "Ancient", title: "Village roots", text: "Played for centuries across the subcontinent under names like hu-tu-tu, chedugudu and sadugudu.", place: "Indian subcontinent", lat: 22.5, lng: 79 },
      { year: "1936", title: "Berlin demonstration", text: "Kabaddi is demonstrated at the Berlin Olympics.", place: "Berlin", ...BERLIN },
      { year: "1990", title: "Asian Games", text: "Kabaddi joins the Asian Games and India win gold.", place: "Beijing", lat: 39.9042, lng: 116.4074 },
      { year: "2004", title: "First World Cup", text: "India win the first Kabaddi World Cup.", place: "Mumbai", ...MUMBAI },
      { year: "2014", title: "Pro Kabaddi League", text: "The PKL launches and becomes one of India's most-watched leagues.", place: "Mumbai", ...MUMBAI },
      { year: "2016", title: "World Cup again", text: "India beat Iran in the World Cup final.", place: "Ahmedabad", lat: 23.0225, lng: 72.5714 },
      { year: "2023", title: "Asian Games gold", text: "India's men and women both win gold in Hangzhou.", place: "Hangzhou", lat: 30.2741, lng: 120.1551 },
    ],
    legends: [
      {
        name: "Anup Kumar",
        role: "Raider, captain",
        summary: "'Captain Cool', who led India to the 2016 World Cup and U Mumba to the PKL title.",
        journey: [
          { year: "1983", title: "Born in Haryana", text: "Grows up in Palra village near Gurugram.", place: "Gurugram, Haryana", lat: 28.4595, lng: 77.0266 },
          { year: "2010", title: "Asian Games gold", text: "Wins gold with India.", place: "Guangzhou", lat: 23.1291, lng: 113.2644 },
          { year: "2014", title: "Second Asian gold", text: "Another Asian Games gold.", place: "Incheon", lat: 37.4563, lng: 126.7052 },
          { year: "2015", title: "PKL champion", text: "Captains U Mumba to the Pro Kabaddi League title.", place: "Mumbai", ...MUMBAI },
          { year: "2016", title: "World Cup captain", text: "Leads India to the Kabaddi World Cup.", place: "Ahmedabad", lat: 23.0225, lng: 72.5714 },
        ],
      },
      {
        name: "Pardeep Narwal",
        role: "Raider",
        summary: "The 'Dubki King' and the Pro Kabaddi League's most prolific raider.",
        journey: [
          { year: "1997", title: "Born in Haryana", text: "Grows up in Rindhana village, Sonipat.", place: "Sonipat, Haryana", lat: 28.9931, lng: 77.0151 },
          { year: "2016", title: "Patna Pirates", text: "Wins the first of three straight PKL titles.", place: "Patna", lat: 25.5941, lng: 85.1376 },
          { year: "2017", title: "369 raid points", text: "Sets the record for raid points in a PKL season.", place: "Patna", lat: 25.5941, lng: 85.1376 },
        ],
      },
      {
        name: "Pawan Sehrawat",
        role: "Raider, captain",
        summary: "The 'Hi-Flyer' who captained India to Asian Games gold.",
        journey: [
          { year: "2018", title: "PKL champion & MVP", text: "Wins the title with Bengaluru Bulls and is named Most Valuable Player.", place: "Bengaluru", lat: 12.9716, lng: 77.5946 },
          { year: "2023", title: "Asian Games gold", text: "Captains India to gold in Hangzhou.", place: "Hangzhou", lat: 30.2741, lng: 120.1551 },
        ],
      },
    ],
  },

  badminton: {
    why: {
      headline: "The fastest racket sport in the world",
      intro: "Badminton is easy to start and hard to master. It builds reflexes, agility and fitness, and India now produces world and Olympic medallists.",
      reasons: [
        { icon: "zap", title: "Reflexes", text: "Smashes are among the fastest shots in sport, so reaction time improves fast." },
        { icon: "heart", title: "Agility and stamina", text: "Lunges, jumps and quick recoveries make it a full-body workout." },
        { icon: "brain", title: "Deception", text: "Drops, clears and net shots let a clever player beat a faster one." },
        { icon: "trophy", title: "World-class coaching", text: "Academies in Hyderabad, Bengaluru and elsewhere have produced world champions." },
      ],
      start: ["Play doubles at a local club to learn court movement.", "Get coaching early for grip and footwork, the foundation of every shot.", "Enter district and state ranking tournaments."],
    },
    history: [
      { year: "1870s", title: "'Poona'", text: "British officers play an early form of the game, called 'Poona'.", place: "Pune", lat: 18.5204, lng: 73.8567 },
      { year: "1873", title: "A name is born", text: "The game becomes known as badminton after Badminton House in England.", place: "Badminton House, England", lat: 51.5446, lng: -2.2847 },
      { year: "1980", title: "Padukone's All England", text: "Prakash Padukone becomes the first Indian to win the All England title.", place: "London", ...LONDON },
      { year: "1992", title: "Olympic sport", text: "Badminton becomes a full Olympic sport.", place: "Barcelona", lat: 41.3874, lng: 2.1686 },
      { year: "2001", title: "Gopichand's All England", text: "Pullela Gopichand wins the All England title.", place: "Birmingham", lat: 52.4862, lng: -1.8904 },
      { year: "2012", title: "First Olympic medal", text: "Saina Nehwal wins bronze, India's first Olympic badminton medal.", place: "London", ...LONDON },
      { year: "2016", title: "Olympic silver", text: "PV Sindhu wins silver in Rio.", place: "Rio de Janeiro", lat: -22.9068, lng: -43.1729 },
      { year: "2022", title: "Thomas Cup", text: "India win the Thomas Cup for the first time.", place: "Bangkok", lat: 13.7563, lng: 100.5018 },
    ],
    legends: [
      {
        name: "Prakash Padukone",
        role: "Singles",
        summary: "India's first badminton world star and founder of a leading academy.",
        journey: [
          { year: "1955", title: "Born in Bengaluru", text: "Learns the game from his father.", place: "Bengaluru", lat: 12.9716, lng: 77.5946 },
          { year: "1980", title: "All England champion", text: "The first Indian to win the All England title.", place: "London", ...LONDON },
          { year: "1983", title: "World Championships bronze", text: "India's first medal at the World Championships.", place: "Copenhagen", lat: 55.6761, lng: 12.5683 },
          { year: "1994", title: "Academy founder", text: "Co-founds the Prakash Padukone Badminton Academy.", place: "Bengaluru", lat: 12.9716, lng: 77.5946 },
        ],
      },
      {
        name: "Saina Nehwal",
        role: "Singles",
        summary: "India's first Olympic badminton medallist and the first Indian woman ranked world No. 1.",
        journey: [
          { year: "1990", title: "Born in Hisar", text: "Moves to Hyderabad as a child to train.", place: "Hisar", lat: 29.1492, lng: 75.7217 },
          { year: "2000s", title: "Hyderabad", text: "Trains under Pullela Gopichand.", place: "Hyderabad", ...HYDERABAD },
          { year: "2012", title: "Olympic bronze", text: "India's first Olympic badminton medal.", place: "London", ...LONDON },
          { year: "2015", title: "World No. 1", text: "Becomes the first Indian woman ranked world No. 1.", place: "New Delhi", lat: 28.6139, lng: 77.209 },
        ],
      },
      {
        name: "PV Sindhu",
        role: "Singles",
        summary: "World champion and two-time Olympic medallist.",
        journey: [
          { year: "1995", title: "Born in Hyderabad", text: "Daughter of two volleyball players.", place: "Hyderabad", ...HYDERABAD },
          { year: "2016", title: "Olympic silver", text: "Reaches the Olympic final in Rio.", place: "Rio de Janeiro", lat: -22.9068, lng: -43.1729 },
          { year: "2019", title: "World champion", text: "Wins the World Championships, a first for India.", place: "Basel", lat: 47.5596, lng: 7.5886 },
          { year: "2021", title: "Tokyo bronze", text: "A second Olympic medal.", place: "Tokyo", lat: 35.6762, lng: 139.6503 },
        ],
      },
    ],
  },

  tennis: {
    why: {
      headline: "A sport for life, played all over the world",
      intro: "Tennis builds footwork, timing and mental toughness, because in singles you solve every problem on your own. You can play it from childhood to old age.",
      reasons: [
        { icon: "target", title: "Precision", text: "Placing a serve or a passing shot to the centimetre takes great technique." },
        { icon: "brain", title: "Mental toughness", text: "Winning big points under pressure teaches composure." },
        { icon: "heart", title: "All-round fitness", text: "Sprints, quick changes of direction and long rallies build speed and stamina." },
        { icon: "trophy", title: "Global stage", text: "India has a proud record in doubles and the Davis Cup, with AITA tournaments to climb." },
      ],
      start: ["Take group lessons at a club to learn grips and footwork.", "Play AITA junior tournaments to earn a national ranking.", "Practise the serve: it's the only shot you fully control."],
    },
    history: [
      { year: "1880s", title: "Arrival in India", text: "Tennis arrives with British clubs and spreads through the big cities.", place: "Calcutta", ...KOLKATA },
      { year: "1960", title: "Krishnan at Wimbledon", text: "Ramanathan Krishnan reaches the Wimbledon semi-finals.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
      { year: "1966", title: "Davis Cup final", text: "India reach their first Davis Cup final, against Australia.", place: "Melbourne", ...MELBOURNE },
      { year: "1987", title: "Davis Cup final", text: "India reach the final again, this time against Sweden.", place: "Gothenburg", lat: 57.7089, lng: 11.9746 },
      { year: "1996", title: "Olympic bronze", text: "Leander Paes wins singles bronze in Atlanta.", place: "Atlanta", lat: 33.749, lng: -84.388 },
      { year: "1997", title: "First Grand Slam title", text: "Mahesh Bhupathi wins the French Open mixed doubles.", place: "Paris", lat: 48.8566, lng: 2.3522 },
      { year: "1999", title: "World's best pair", text: "Paes and Bhupathi win Wimbledon and become the No. 1 doubles team.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
      { year: "2015", title: "Sania at No. 1", text: "Sania Mirza wins Wimbledon doubles and reaches world No. 1.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
      { year: "2024", title: "Bopanna at 43", text: "Rohan Bopanna wins the Australian Open doubles and becomes the oldest world No. 1.", place: "Melbourne", ...MELBOURNE },
    ],
    legends: [
      {
        name: "Leander Paes",
        role: "Doubles specialist",
        summary: "18 Grand Slam doubles titles and a record seven Olympic Games.",
        journey: [
          { year: "1973", title: "Born in Calcutta", text: "Son of an Olympic hockey medallist.", place: "Kolkata", ...KOLKATA },
          { year: "1990", title: "Wimbledon junior champion", text: "Wins the boys' singles title at Wimbledon.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
          { year: "1996", title: "Olympic bronze", text: "Wins singles bronze in Atlanta.", place: "Atlanta", lat: 33.749, lng: -84.388 },
          { year: "1999", title: "Wimbledon doubles", text: "Wins Wimbledon with Mahesh Bhupathi.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
          { year: "2016", title: "Seventh Olympics", text: "The first tennis player to play at seven Olympics.", place: "Rio de Janeiro", lat: -22.9068, lng: -43.1729 },
        ],
      },
      {
        name: "Sania Mirza",
        role: "Doubles & singles",
        summary: "Six Grand Slam titles and India's first woman ranked world No. 1.",
        journey: [
          { year: "1986", title: "Hyderabad", text: "Born in Mumbai and raised in Hyderabad, where she starts playing at six.", place: "Hyderabad", ...HYDERABAD },
          { year: "2003", title: "Wimbledon girls' title", text: "Wins the Wimbledon girls' doubles.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
          { year: "2005", title: "WTA title at home", text: "The first Indian woman to win a WTA singles title.", place: "Hyderabad", ...HYDERABAD },
          { year: "2015", title: "World No. 1", text: "Wins Wimbledon doubles and tops the rankings.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
          { year: "2016", title: "Australian Open", text: "Adds the Australian Open women's doubles.", place: "Melbourne", ...MELBOURNE },
        ],
      },
      {
        name: "Ramanathan Krishnan",
        role: "Singles",
        summary: "Twice a Wimbledon semi-finalist and leader of India's first Davis Cup final.",
        journey: [
          { year: "1937", title: "Born in Madras", text: "Coached by his father.", place: "Chennai", lat: 13.0827, lng: 80.2707 },
          { year: "1954", title: "Wimbledon junior champion", text: "Wins the Wimbledon boys' title.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
          { year: "1960", title: "Wimbledon semi-final", text: "The first of two straight Wimbledon semi-finals.", place: "Wimbledon, London", lat: 51.4343, lng: -0.2141 },
          { year: "1966", title: "Davis Cup final", text: "Leads India to the Davis Cup final.", place: "Melbourne", ...MELBOURNE },
        ],
      },
    ],
  },
};
