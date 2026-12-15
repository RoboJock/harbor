export type ApiExample = {
  name: string;
  url: string;
  uses: string;
  blurb: string;
};

export const categoryNames: Record<string, string> = {
  animals: "Animals",
  anime: "Anime",
  ai: "AI",
  "anti-malware": "Anti-Malware",
  "art-and-design": "Art & Design",
  "authentication-and-authorization": "Authentication & Authorization",
  blockchain: "Blockchain",
  books: "Books",
  business: "Business",
  calendar: "Calendar",
  "cloud-storage-and-file-sharing": "Cloud Storage & File Sharing",
  "continuous-integration": "Continuous Integration",
  cryptocurrency: "Cryptocurrency",
  "currency-exchange": "Currency Exchange",
  "data-validation": "Data Validation",
  development: "Development",
  dictionaries: "Dictionaries",
  "documents-and-productivity": "Documents & Productivity",
  email: "Email",
  entertainment: "Entertainment",
  environment: "Environment",
  events: "Events",
  finance: "Finance",
  "food-and-drink": "Food & Drink",
  "games-and-comics": "Games & Comics",
  geocoding: "Geocoding",
  government: "Government",
  health: "Health",
  jobs: "Jobs",
  "machine-learning": "Machine Learning",
  music: "Music",
  news: "News",
  "open-data": "Open Data",
  "open-source-projects": "Open Source Projects",
  patent: "Patent",
  personality: "Personality",
  phone: "Phone",
  photography: "Photography",
  podcasts: "Podcasts",
  programming: "Programming",
  "science-and-math": "Science & Math",
  security: "Security",
  shopping: "Shopping",
  social: "Social",
  "sports-and-fitness": "Sports & Fitness",
  "test-data": "Test Data",
  "text-analysis": "Text Analysis",
  tracking: "Tracking",
  transportation: "Transportation",
  "url-shorteners": "URL Shorteners",
  vehicle: "Vehicle",
  video: "Video",
  weather: "Weather",
  analytics: "Analytics",
  "bar-and-qr-codes": "Bar & QR Codes",
  "casino-and-gambling": "Casino & Gambling",
  "chats-and-messaging": "Chats & Messaging",
  education: "Education",
  hardware: "Hardware",
  "iot-and-home-automation": "IoT & Home Automation",
  "maps-and-geo": "Maps & Geo",
  "marketing-and-seo": "Marketing & SEO",
  other: "Other",
  payments: "Payments",
  "post-and-logistics": "Post & Logistics",
  "real-estate": "Real Estate",
  "scrapers-and-data-mining": "Scrapers & Data Mining",
  search: "Search",
  testing: "Testing",
  travel: "Travel",
  "virtual-and-augmented-reality": "Virtual & Augmented Reality",
  visualizations: "Visualizations",
  voice: "Voice",
};

const examples: Record<string, ApiExample[]> = {
  animals: [
    {
      name: "ReactVerse",
      url: "https://react-verse-xi.vercel.app",
      uses: "Dog CEO and Cataas",
      blurb: "A public playground with pages of random dog and cat photos pulled from free animal image APIs.",
    },
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "Dog CEO and The Cat API",
      blurb: "A live dashboard that mixes world data with pet photos from Dog CEO and The Cat API.",
    },
  ],
  anime: [
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "Jikan",
      blurb: "A public collection of small web apps, including an anime browser built on the Jikan MyAnimeList API.",
    },
  ],
  "art-and-design": [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "Art Institute of Chicago",
      blurb: "Shows artwork from the Art Institute of Chicago’s public API alongside its other live feeds.",
    },
  ],
  blockchain: [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "mempool.space",
      blurb: "Tracks Bitcoin activity, including mempool data, on a public real-time dashboard.",
    },
  ],
  books: [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "Open Library",
      blurb: "Surfaces trending books from the Open Library API on a public dashboard.",
    },
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "Open Library",
      blurb: "Includes a book search app that looks up titles and authors through Open Library.",
    },
  ],
  calendar: [
    {
      name: "Terra Pulse",
      url: "https://github.com/777rei/Terra_Pulse",
      uses: "Nager.Date",
      blurb: "An open-source dashboard that lists public holidays from the Nager.Date API next to weather, news, and markets.",
    },
  ],
  cryptocurrency: [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "CoinGecko",
      blurb: "A live site that shows crypto prices and market data from CoinGecko.",
    },
    {
      name: "InfoPulse",
      url: "https://info-pulse-omega.vercel.app",
      uses: "CoinGecko",
      blurb: "A dashboard for headlines, weather, and crypto prices, with the coin data coming from CoinGecko.",
    },
    {
      name: "ReactVerse",
      url: "https://react-verse-xi.vercel.app",
      uses: "CoinGecko",
      blurb: "An open API playground with a crypto page fed by CoinGecko.",
    },
  ],
  "currency-exchange": [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "Frankfurter",
      blurb: "Uses the Frankfurter exchange-rate API as one of its live money feeds.",
    },
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "Exchange rates",
      blurb: "Includes a currency exchange app among its public API demos.",
    },
  ],
  development: [
    {
      name: "API Pulse",
      url: "https://github-pulse-dashboard.vercel.app",
      uses: "GitHub",
      blurb: "Looks up a GitHub username and turns the public API response into a small profile view.",
    },
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "GitHub, Stack Exchange, and npm",
      blurb: "Shows trending repos, hot Stack Overflow questions, and npm trends on one public page.",
    },
  ],
  dictionaries: [
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "Datamuse",
      blurb: "Includes a word-finding app powered by the Datamuse API.",
    },
  ],
  entertainment: [
    {
      name: "ReactVerse",
      url: "https://react-verse-xi.vercel.app",
      uses: "Studio Ghibli API",
      blurb: "Browses Studio Ghibli films from the free Ghibli API.",
    },
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "OMDb and TVMaze",
      blurb: "Has movie and TV lookups built on OMDb and TVMaze.",
    },
  ],
  environment: [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "USGS and Open-Meteo",
      blurb: "Shows earthquakes from USGS and environmental readings from Open-Meteo.",
    },
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "World Air Quality Index",
      blurb: "Includes an air-quality monitor built on a public air-quality API.",
    },
  ],
  finance: [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "Finnhub and market feeds",
      blurb: "A public dashboard of stock movers and market indexes.",
    },
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "FRED and the World Bank",
      blurb: "Includes apps for Federal Reserve economic data and World Bank indicators.",
    },
  ],
  "food-and-drink": [
    {
      name: "ReactVerse",
      url: "https://react-verse-xi.vercel.app",
      uses: "TheMealDB",
      blurb: "A recipe browser that pulls meals from TheMealDB.",
    },
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "TheMealDB",
      blurb: "Shows a daily recipe from TheMealDB on its public dashboard.",
    },
  ],
  "games-and-comics": [
    {
      name: "Pokémon practice app",
      url: "https://pokeapi-practice.netlify.app",
      uses: "PokéAPI",
      blurb: "A public site that lists Pokémon, their stats, and their abilities from PokéAPI.",
    },
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "PokéAPI and RAWG",
      blurb: "Includes a Pokémon explorer and a video-game lookup built on RAWG.",
    },
  ],
  geocoding: [
    {
      name: "ways",
      url: "https://maxgfr.github.io/ways",
      uses: "Nominatim and Photon",
      blurb: "A public trip planner that turns the place you type into a map point with open geocoding APIs.",
    },
  ],
  government: [
    {
      name: "CodeOrbit Hub",
      url: "https://codeorbit-hub.netlify.app",
      uses: "US Census",
      blurb: "Includes an app for browsing US Census demographic data.",
    },
  ],
  health: [
    {
      name: "ReactVerse",
      url: "https://react-verse-xi.vercel.app",
      uses: "disease.sh",
      blurb: "Has a health stats page that reads pandemic numbers from a public disease API.",
    },
  ],
  music: [
    {
      name: "Your Spotify World",
      url: "https://evanfantozzi.pythonanywhere.com",
      uses: "Spotify, MusicBrainz, and Nominatim",
      blurb: "Maps where your top Spotify artists are from, using Spotify, MusicBrainz, and a geocoding API.",
    },
  ],
  news: [
    {
      name: "Newscast",
      url: "https://markmgill.github.io/Newscast/",
      uses: "NewsAPI",
      blurb: "A news and weather site. Stories come from NewsAPI, and you can open the full article from there.",
    },
    {
      name: "InfoPulse",
      url: "https://info-pulse-omega.vercel.app",
      uses: "NewsAPI",
      blurb: "A dashboard whose headline feed is powered by NewsAPI.",
    },
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "Hacker News and news RSS",
      blurb: "A live page of tech and world headlines from public news feeds.",
    },
  ],
  "open-data": [
    {
      name: "ways",
      url: "https://maxgfr.github.io/ways",
      uses: "OpenStreetMap, Transitous, and Valhalla",
      blurb: "A trip planner that runs only on open data. The page says which public service it is calling.",
    },
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "USGS, NASA, and other open feeds",
      blurb: "Pulls earthquakes, space weather, and other open datasets into one public dashboard.",
    },
  ],
  "open-source-projects": [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "GitHub",
      blurb: "Shows trending open-source repositories from the GitHub API.",
    },
    {
      name: "API Pulse",
      url: "https://github-pulse-dashboard.vercel.app",
      uses: "GitHub",
      blurb: "A small public demo that reads a GitHub profile through the GitHub API.",
    },
  ],
  programming: [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "Stack Exchange and npm",
      blurb: "Lists hot programming questions and npm package trends from public developer APIs.",
    },
  ],
  "science-and-math": [
    {
      name: "ReactVerse",
      url: "https://react-verse-xi.vercel.app",
      uses: "Open Notify",
      blurb: "Shows where the International Space Station is, and who is aboard, using Open Notify.",
    },
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "NASA",
      blurb: "Includes space-weather and launch data from public NASA feeds.",
    },
  ],
  social: [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "Reddit and Bluesky",
      blurb: "Shows public social posts from Reddit and Bluesky next to its news feeds.",
    },
  ],
  "sports-and-fitness": [
    {
      name: "TerminalFeed",
      url: "https://terminalfeed.io",
      uses: "ESPN",
      blurb: "A public dashboard that includes sports scores from ESPN’s data feeds.",
    },
  ],
  "test-data": [
    {
      name: "Public APIs Showcase",
      url: "https://public-apis-showcase.vercel.app",
      uses: "JSONPlaceholder",
      blurb: "A public demo site that calls sample endpoints, including JSONPlaceholder, straight from the browser.",
    },
  ],
  transportation: [
    {
      name: "ways",
      url: "https://maxgfr.github.io/ways",
      uses: "Transitous and Valhalla",
      blurb: "Plans trips by transit, bike, or foot using open routing APIs, with no account.",
    },
  ],
  weather: [
    {
      name: "Newscast",
      url: "https://markmgill.github.io/Newscast/",
      uses: "OpenWeatherMap",
      blurb: "Asks for your location, then shows the forecast from OpenWeatherMap next to the day’s news.",
    },
    {
      name: "API Pulse",
      url: "https://github-pulse-dashboard.vercel.app",
      uses: "Open-Meteo",
      blurb: "A public demo with a weather card for any city, using Open-Meteo and no key.",
    },
    {
      name: "ReactVerse",
      url: "https://react-verse-xi.vercel.app",
      uses: "wttr.in",
      blurb: "An open playground whose weather page reads forecasts from wttr.in.",
    },
  ],
};

export function categoryExamples(slug: string) {
  return examples[slug] ?? [];
}
