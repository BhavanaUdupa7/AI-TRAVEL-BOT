require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model("User", userSchema);

const chatSchema = new mongoose.Schema({
  title: { type: String, required: true },
  userId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Chat = mongoose.model("Chat", chatSchema);

const messageSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", required: true },
  userId: { type: String, required: true },
  type: { type: String, enum: ["user", "bot"], required: true },
  text: String,
  itinerary: { type: Array, default: [] },
  hotels: { type: Array, default: [] },
  restaurants: { type: Array, default: [] },
  createdAt: { type: Date, default: Date.now }
});
const Message = mongoose.model("Message", messageSchema);

const cityBudgetData = {
  Mumbai: { stayPerDay: 3600, foodPerDay: 700, transportPerDay: 250, activitiesPerDay: 1500 },
  Delhi: { stayPerDay: 2200, foodPerDay: 600, transportPerDay: 250, activitiesPerDay: 1200 },
  Bangalore: { stayPerDay: 1700, foodPerDay: 600, transportPerDay: 200, activitiesPerDay: 1000 },
  Kolkata: { stayPerDay: 1500, foodPerDay: 500, transportPerDay: 180, activitiesPerDay: 900 },
  Chennai: { stayPerDay: 1400, foodPerDay: 550, transportPerDay: 180, activitiesPerDay: 950 },
  Hyderabad: { stayPerDay: 1300, foodPerDay: 500, transportPerDay: 180, activitiesPerDay: 900 },
  Ahmedabad: { stayPerDay: 1200, foodPerDay: 450, transportPerDay: 150, activitiesPerDay: 800 },
  Pune: { stayPerDay: 1500, foodPerDay: 500, transportPerDay: 180, activitiesPerDay: 900 },
  Surat: { stayPerDay: 1000, foodPerDay: 400, transportPerDay: 140, activitiesPerDay: 700 },
  Jaipur: { stayPerDay: 1100, foodPerDay: 400, transportPerDay: 150, activitiesPerDay: 800 },
  Lucknow: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Kanpur: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Nagpur: { stayPerDay: 1000, foodPerDay: 400, transportPerDay: 130, activitiesPerDay: 750 },
  Indore: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Thane: { stayPerDay: 1500, foodPerDay: 500, transportPerDay: 150, activitiesPerDay: 900 },
  Bhopal: { stayPerDay: 1000, foodPerDay: 380, transportPerDay: 130, activitiesPerDay: 730 },
  Visakhapatnam: { stayPerDay: 1200, foodPerDay: 450, transportPerDay: 150, activitiesPerDay: 800 },
  Patna: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Vadodara: { stayPerDay: 1100, foodPerDay: 400, transportPerDay: 130, activitiesPerDay: 750 },
  Ghaziabad: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Ludhiana: { stayPerDay: 1000, foodPerDay: 400, transportPerDay: 130, activitiesPerDay: 750 },
  Agra: { stayPerDay: 1000, foodPerDay: 400, transportPerDay: 130, activitiesPerDay: 750 },
  Nashik: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Faridabad: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Meerut: { stayPerDay: 850, foodPerDay: 330, transportPerDay: 110, activitiesPerDay: 650 },
  Rajkot: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Kalyan: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Vasai: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Varanasi: { stayPerDay: 800, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Srinagar: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Aurangabad: { stayPerDay: 800, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Dhanbad: { stayPerDay: 800, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Amritsar: { stayPerDay: 1000, foodPerDay: 380, transportPerDay: 130, activitiesPerDay: 750 },
  NaviMumbai: { stayPerDay: 1500, foodPerDay: 500, transportPerDay: 150, activitiesPerDay: 900 },
  Allahabad: { stayPerDay: 850, foodPerDay: 320, transportPerDay: 100, activitiesPerDay: 650 },
  Prayagraj: { stayPerDay: 850, foodPerDay: 320, transportPerDay: 100, activitiesPerDay: 650 },
  Ranchi: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Howrah: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 130, activitiesPerDay: 700 },
  Coimbatore: { stayPerDay: 1000, foodPerDay: 400, transportPerDay: 140, activitiesPerDay: 750 },
  Jabalpur: { stayPerDay: 850, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Gwalior: { stayPerDay: 850, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Vijayawada: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Jodhpur: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Madurai: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Raipur: { stayPerDay: 800, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Kota: { stayPerDay: 850, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Guwahati: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Chandigarh: { stayPerDay: 1100, foodPerDay: 400, transportPerDay: 140, activitiesPerDay: 750 },
  Solapur: { stayPerDay: 850, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Hubli: { stayPerDay: 850, foodPerDay: 320, transportPerDay: 110, activitiesPerDay: 650 },
  Mysore: { stayPerDay: 1100, foodPerDay: 400, transportPerDay: 140, activitiesPerDay: 750 },
  Tiruchirappalli: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Bengaluru: { stayPerDay: 1700, foodPerDay: 600, transportPerDay: 200, activitiesPerDay: 1000 },
  Mangalore: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Mangaluru: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Udupi: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Uttarakannada: { stayPerDay: 900, foodPerDay: 350, transportPerDay: 120, activitiesPerDay: 700 },
  Coorg: { stayPerDay: 1100, foodPerDay: 400, transportPerDay: 140, activitiesPerDay: 750 }
};

const budgetRecommendations = (dailyBudget) => {
  if (dailyBudget <= 2000) {
    return {
      transport: { cost: 200, description: "Local bus or metro ride" },
      stay: { cost: 1200, description: "Hostel or dormitory" },
      food: { cost: 150, description: "Street food and budget meals" },
      activities: { cost: 400, description: "Free or low-cost attractions" }
    };
  } else if (dailyBudget <= 5000) {
    return {
      transport: { cost: 300, description: "Uber/auto for short rides" },
      stay: { cost: 2500, description: "Budget hotels or guesthouses" },
      food: { cost: 600, description: "Mid-range restaurants" },
      activities: { cost: 1000, description: "Popular paid attractions and tours" }
    };
  } else {
    return {
      transport: { cost: 600, description: "Private taxi or car rental" },
      stay: { cost: 4000, description: "3-4 star hotels" },
      food: { cost: 1000, description: "High-end restaurants" },
      activities: { cost: 2500, description: "Premium activities and guided tours" }
    };
  }
};

function distance(lat1, lng1, lat2, lng2) {
  function toRad(x) { return x * Math.PI / 180; }
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lng2 - lng1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)**2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function orderPlacesByRoute(startLocation, places) {
  const ordered = [];
  const unvisited = [...places];
  let currentLoc = startLocation;
  while (unvisited.length > 0) {
    let nearestIndex = 0;
    let minDist = distance(currentLoc.lat, currentLoc.lng, unvisited[0].geometry.location.lat, unvisited[0].geometry.location.lng);
    for (let i = 1; i < unvisited.length; i++) {
      const d = distance(currentLoc.lat, currentLoc.lng, unvisited[i].geometry.location.lat, unvisited[i].geometry.location.lng);
      if (d < minDist) {
        minDist = d;
        nearestIndex = i;
      }
    }
    const nearestPlace = unvisited.splice(nearestIndex, 1)[0];
    ordered.push(nearestPlace);
    currentLoc = nearestPlace.geometry.location;
  }
  return ordered;
}

app.get("/", (req, res) => {
  res.send("✅ AI Travel Buddy backend running!");
});

// Register endpoint
app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }
  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: "Username already exists" });
    }
    const user = await User.create({ username, password });
    res.json({ ok: true, message: "User registered successfully", userId: user.username });
  } catch (err) {
    res.status(500).json({ error: "Registration failed" });
  }
});

// Login endpoint
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }
  try {
    const user = await User.findOne({ username, password });
    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" });
    }
    res.json({ ok: true, message: "Login successful", userId: user.username });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});

app.get("/chats", async (req, res) => {
  const userId = req.query.userId || "default";
  const chats = await Chat.find({ userId }).sort({ createdAt: -1 });
  res.json({ ok: true, chats });
});

app.post("/chats", async (req, res) => {
  const { title, userId = "default" } = req.body;
  if (!title) return res.status(400).json({ error: "No title" });
  const chat = await Chat.create({ title, userId });
  res.json({ ok: true, chat });
});

app.delete("/chats/:chatId", async (req, res) => {
  const chatId = req.params.chatId;
  await Message.deleteMany({ chatId });
  await Chat.deleteOne({ _id: chatId });
  res.json({ ok: true });
});

app.get("/messages", async (req, res) => {
  const chatId = req.query.chatId;
  if (!chatId) return res.status(400).json({ error: "chatId required" });
  const messages = await Message.find({ chatId }).sort({ createdAt: 1 });
  res.json({ ok: true, messages });
});

app.post("/plan", async (req, res) => {
  const { destination, days = 2, budget = 5000, userId = "default", originMessage, chatId } = req.body;
  const apiKey = process.env.GOOGLE_API_KEY;

  if (!destination || destination.trim().length === 0) {
    return res.status(400).json({ error: "Destination missing" });
  }

  try {
    const searchQuery = `tourist attractions near ${destination}`;
    const attractionUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}`;
    const attractionRes = await axios.get(attractionUrl);
    let attractions = attractionRes.data.results || [];
    if (attractions.length < 3) {
      const altUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=places+to+visit+in+${encodeURIComponent(destination)}&key=${apiKey}`;
      const altRes = await axios.get(altUrl);
      attractions = altRes.data.results || [];
    }

    const hotelUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=hotels+in+${encodeURIComponent(destination)}&key=${apiKey}`;
    const hotelRes = await axios.get(hotelUrl);
    const hotels = hotelRes.data.results || [];

    const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(destination)}&key=${apiKey}`;
    const geoRes = await axios.get(geoUrl);
    const location = geoRes.data.results[0]?.geometry?.location;
    if (!location) {
      return res.status(400).json({ error: "Failed to geocode destination." });
    }
    const { lat, lng } = location;

    const nearFoodUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=5000&type=restaurant&key=${apiKey}`;
    const nearFoodRes = await axios.get(nearFoodUrl);
    let restaurants = nearFoodRes.data.results || [];
    if (restaurants.length === 0) {
      const foodUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=restaurants+in+${encodeURIComponent(destination)}&key=${apiKey}`;
      const foodRes = await axios.get(foodUrl);
      restaurants = foodRes.data.results || [];
    }

    attractions = orderPlacesByRoute({ lat, lng }, attractions);

    const perDay = Math.ceil(attractions.length / days);
    const itinerary = [];
    for (let i = 0; i < days; i++) {
      const dayPlaces = attractions.slice(i * perDay, (i + 1) * perDay).map((p) => ({
        name: p.name,
        address: p.formatted_address || p.vicinity,
        rating: p.rating || "N/A",
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.geometry.location.lat)},${encodeURIComponent(p.geometry.location.lng)}`
      }));
      itinerary.push({ day: i + 1, places: dayPlaces });
    }

    const BUDGET_SPLIT_PERCENTAGES = { stay: 0.4, food: 0.25, transport: 0.2, activities: 0.1, buffer: 0.05 };
    const budgetSplit = {};
    Object.keys(BUDGET_SPLIT_PERCENTAGES).forEach((key) => {
      budgetSplit[key] = Math.floor(budget * BUDGET_SPLIT_PERCENTAGES[key]);
    });

    const dailyBudget = Math.floor(budget / days);
    const rec = budgetRecommendations(dailyBudget);
    const budgetSuggestions = {
      stay: rec.stay.description,
      food: rec.food.description,
      transport: rec.transport.description,
      activities: rec.activities.description
    };

    const greetings = [
      "Hey traveler 👋",
      "Hi there ✨",
      "Yo adventurer 😎",
      "Hello wanderer 🌏"
    ];
    const greet = greetings[Math.floor(Math.random() * greetings.length)];

    let summary = `${greet}\n\nHere's your ${days}-day trip plan for *${destination}* within a budget of ₹${budget}.\n\nSuggestions:\n`;
    summary += `• Stay: ${budgetSuggestions.stay} (~₹${rec.stay.cost}/day)\n`;
    summary += `• Food: ${budgetSuggestions.food} (~₹${rec.food.cost}/day)\n`;
    summary += `• Transport: ${budgetSuggestions.transport} (~₹${rec.transport.cost}/day)\n`;
    summary += `• Activities: ${budgetSuggestions.activities} (~₹${rec.activities.cost}/day)\n\n`;

    summary += `💰 Budget Split:\n`;
    summary += `• Stay: ₹${budgetSplit.stay}\n`;
    summary += `• Food: ₹${budgetSplit.food}\n`;
    summary += `• Transport: ₹${budgetSplit.transport}\n`;
    summary += `• Activities: ₹${budgetSplit.activities}\n`;
    summary += `• Buffer: ₹${budgetSplit.buffer}\n\n`;

    summary += `🗓️ Itinerary:\n`;
    itinerary.forEach((day) => {
      summary += `Day ${day.day}:\n`;
      day.places.forEach((p) => {
        summary += `  - ${p.name} (${p.rating}⭐)\n`;
      });
      summary += `\n`;
    });

    summary += `🏨 Stay Options:\n`;
    if (hotels.length === 0) summary += "(No hotels found)\n";
    hotels.slice(0, 5).forEach((h) => {
      summary += `  - ${h.name} (${h.rating}⭐)\n`;
    });
    summary += `\n`;

    summary += `🍴 Food Spots:\n`;
    if (restaurants.length === 0) summary += "(No restaurants found)\n";
    restaurants.slice(0, 5).forEach((r) => {
      summary += `  - ${r.name} (${r.rating}⭐)\n`;
    });
    summary += `\n`;

    summary += `✨ Budget Recommendations:\n`;
    summary += `  Stay: ${budgetSuggestions.stay}\n`;
    summary += `  Food: ${budgetSuggestions.food}\n`;
    summary += `  Transport: ${budgetSuggestions.transport}\n`;
    summary += `  Activities: ${budgetSuggestions.activities}\n`;

    if (chatId) {
      if (originMessage) {
        await Message.create({ chatId, userId, type: "user", text: originMessage });
      }

      await Message.create({
        chatId,
        userId,
        type: "bot",
        text: summary,
        itinerary,
        hotels: hotels.slice(0, 5).map(h => ({
          name: h.name,
          address: h.formatted_address || h.vicinity,
          rating: h.rating || "N/A",
          mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.geometry.location.lat)},${encodeURIComponent(h.geometry.location.lng)}`
        })),
        restaurants: restaurants.length > 0 ? restaurants.slice(0, 5).map(r => ({
          name: r.name,
          address: r.vicinity || "",
          rating: r.rating || "N/A",
          mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.geometry.location.lat)},${encodeURIComponent(r.geometry.location.lng)}`
        })) : []
      });
    }

    res.json({
      ok: true,
      summary,
      destination,
      days,
      budget,
      budgetSplit,
      budgetSuggestions,
      itinerary,
      hotels: hotels.slice(0, 5).map(h => ({
        name: h.name,
        address: h.formatted_address || h.vicinity,
        rating: h.rating || "N/A",
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.geometry.location.lat)},${encodeURIComponent(h.geometry.location.lng)}`
      })),
      restaurants: restaurants.length > 0 ? restaurants.slice(0, 5).map(r => ({
        name: r.name,
        address: r.vicinity || "",
        rating: r.rating || "N/A",
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.geometry.location.lat)},${encodeURIComponent(r.geometry.location.lng)}`
      })) : []
    });
  } catch (err) {
    console.error("Google API error:", err.message);
    res.status(500).json({ error: "Failed to fetch data from Google." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
