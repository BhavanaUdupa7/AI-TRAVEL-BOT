import React, { useState, useEffect } from "react";

const knownCities = [
  "Mumbai","Delhi","Bangalore","Kolkata","Chennai","Hyderabad","Ahmedabad","Pune","Surat","Jaipur","Lucknow","Kanpur","Nagpur","Indore","Thane","Bhopal","Visakhapatnam","Patna","Vadodara","Ghaziabad","Ludhiana","Agra","Nashik","Faridabad","Meerut","Rajkot","Kalyan","Vasai","Varanasi","Srinagar","Aurangabad","Dhanbad","Amritsar","Navi Mumbai","Allahabad","Prayagraj","Ranchi","Howrah","Coimbatore","Jabalpur","Gwalior","Vijayawada","Jodhpur","Madurai","Raipur","Kota","Guwahati","Chandigarh","Solapur","Hubli","Mysore","Tiruchirappalli","Bengaluru","Mangalore","Mangaluru","Udupi","Uttarakannada","Coorg"
];

const BinIcon = () => (
  <svg height="18" width="18" style={{ verticalAlign: 'middle', marginLeft: 4}} viewBox="0 0 24 24" fill="#fff">
    <rect x="9" y="3" width="6" height="2" rx="1"/>
    <rect x="4" y="6" width="16" height="2" rx="1"/>
    <rect x="5" y="8" width="14" height="13" rx="2"/>
    <path d="M9 11v5M12 11v5M15 11v5" stroke="#111" strokeWidth="1.5"/>
  </svg>
);

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLogin, setShowLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [userId, setUserId] = useState("");
  const [authError, setAuthError] = useState("");

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchChats();
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    fetch(`http://localhost:3000/messages?chatId=${activeChatId}`)
      .then(res => res.json())
      .then(data => setMessages(data.messages || []));
  }, [activeChatId]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("http://localhost:3000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.ok) {
        alert("Registration successful! Please login.");
        setShowLogin(true);
        setUsername("");
        setPassword("");
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError("Registration failed. Please try again.");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.ok) {
        setIsAuthenticated(true);
        setUserId(data.userId);
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError("Login failed. Please try again.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserId("");
    setUsername("");
    setPassword("");
    setChats([]);
    setMessages([]);
    setActiveChatId(null);
  };

  const fetchChats = () => {
    fetch(`http://localhost:3000/chats?userId=${userId}`)
      .then(res => res.json())
      .then(data => setChats(data.chats || []));
  };

  const startNewChat = async () => {
    const title = prompt("Enter a chat name:");
    if (!title) return;
    const res = await fetch("http://localhost:3000/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, userId }),
    });
    const data = await res.json();
    if (data.ok) {
      setChats(prev => [data.chat, ...prev]);
      setActiveChatId(data.chat._id);
      setMessages([]);
    }
  };

  const deleteChat = async (chatId) => {
    if (!window.confirm("Delete this chat and all its messages?")) return;
    await fetch(`http://localhost:3000/chats/${chatId}`, {
      method: "DELETE"
    });
    fetchChats();
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeChatId) return;
    const userText = input.trim();
    setMessages(prev => [...prev, { type: "user", text: userText }]);
    setInput("");
    setLoading(true);

    try {
      const parsed = extractTripDetails(userText);
      const res = await fetch("http://localhost:3000/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed, chatId: activeChatId, userId, originMessage: userText }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error("Backend error");
      setMessages(prev => [...prev, {
        type: "bot",
        text: data.summary,
        itinerary: data.itinerary,
        hotels: data.hotels,
        restaurants: data.restaurants
      }]);
    } finally {
      setLoading(false);
    }
  };

  const extractTripDetails = (text) => {
    const daysMatch = text.match(/(\d+)\s*day/i);
    const budgetMatch = text.match(/under\s*(\d+)/i);
    let destination = "";
    for (const city of knownCities) {
      const cityReg = new RegExp(`\\b${city}\\b`, "i");
      if (cityReg.test(text)) {
        destination = city;
        break;
      }
    }
    if (!destination) {
      const cityMatch = text.match(/(?:to|in|for)\s+([A-Za-z\s]+?)(?:\s*trip|$|under)/i);
      destination = cityMatch ? cityMatch[1].trim() : text.trim();
    }
    return {
      destination,
      days: daysMatch ? parseInt(daysMatch[1]) : 2,
      budget: budgetMatch ? parseInt(budgetMatch[1]) : 5000
    };
  };

  if (!isAuthenticated) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "100vh", 
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" 
      }}>
        <div style={{ 
          background: "#fff", 
          padding: "40px 50px", 
          borderRadius: "16px", 
          boxShadow: "0 10px 40px rgba(0,0,0,0.2)", 
          width: "400px",
          textAlign: "center"
        }}>
          <h1 style={{ margin: "0 0 30px 0", color: "#333", fontSize: "28px" }}>
            🌍 AI Travel Buddy
          </h1>
          
          {showLogin ? (
            <form onSubmit={handleLogin}>
              <h2 style={{ margin: "0 0 20px 0", color: "#555", fontSize: "20px" }}>Login</h2>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                style={{ 
                  width: "100%", 
                  padding: "12px", 
                  marginBottom: "15px", 
                  border: "1px solid #ddd", 
                  borderRadius: "8px", 
                  fontSize: "16px",
                  boxSizing: "border-box"
                }}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{ 
                  width: "100%", 
                  padding: "12px", 
                  marginBottom: "15px", 
                  border: "1px solid #ddd", 
                  borderRadius: "8px", 
                  fontSize: "16px",
                  boxSizing: "border-box"
                }}
              />
              {authError && <p style={{ color: "red", fontSize: "14px" }}>{authError}</p>}
              <button 
                type="submit" 
                style={{ 
                  width: "100%", 
                  padding: "12px", 
                  background: "#667eea", 
                  color: "#fff", 
                  border: "none", 
                  borderRadius: "8px", 
                  fontSize: "16px", 
                  fontWeight: "600",
                  cursor: "pointer",
                  marginBottom: "15px"
                }}
              >
                Login
              </button>
              <p style={{ fontSize: "14px", color: "#666" }}>
                Don't have an account?{" "}
                <span 
                  onClick={() => { setShowLogin(false); setAuthError(""); setUsername(""); setPassword(""); }} 
                  style={{ color: "#667eea", cursor: "pointer", fontWeight: "600" }}
                >
                  Register here
                </span>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <h2 style={{ margin: "0 0 20px 0", color: "#555", fontSize: "20px" }}>Register</h2>
              <input
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                style={{ 
                  width: "100%", 
                  padding: "12px", 
                  marginBottom: "15px", 
                  border: "1px solid #ddd", 
                  borderRadius: "8px", 
                  fontSize: "16px",
                  boxSizing: "border-box"
                }}
              />
              <input
                type="password"
                placeholder="Choose a password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{ 
                  width: "100%", 
                  padding: "12px", 
                  marginBottom: "15px", 
                  border: "1px solid #ddd", 
                  borderRadius: "8px", 
                  fontSize: "16px",
                  boxSizing: "border-box"
                }}
              />
              {authError && <p style={{ color: "red", fontSize: "14px" }}>{authError}</p>}
              <button 
                type="submit" 
                style={{ 
                  width: "100%", 
                  padding: "12px", 
                  background: "#764ba2", 
                  color: "#fff", 
                  border: "none", 
                  borderRadius: "8px", 
                  fontSize: "16px", 
                  fontWeight: "600",
                  cursor: "pointer",
                  marginBottom: "15px"
                }}
              >
                Register
              </button>
              <p style={{ fontSize: "14px", color: "#666" }}>
                Already have an account?{" "}
                <span 
                  onClick={() => { setShowLogin(true); setAuthError(""); setUsername(""); setPassword(""); }} 
                  style={{ color: "#764ba2", cursor: "pointer", fontWeight: "600" }}
                >
                  Login here
                </span>
              </p>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div style={{ width: 220, background: "#22223B", color: "#fff", padding: 16, flexShrink: 0 }}>
        <div style={{ marginBottom: 20, textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "14px", fontWeight: "600" }}>👤 {userId}</p>
          <button 
            onClick={handleLogout} 
            style={{ 
              marginTop: 8, 
              padding: "6px 12px", 
              background: "#f44336", 
              color: "#fff", 
              border: "none", 
              borderRadius: "4px", 
              cursor: "pointer",
              fontSize: "12px"
            }}
          >
            Logout
          </button>
        </div>
        <button onClick={startNewChat} style={{ width: "100%", marginBottom: 12, background: "#4A4E69", color: "#fff", border: "none", padding: "10px", borderRadius: "6px", cursor: "pointer" }}>
          + New Chat
        </button>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {chats.map(chat => (
            <li key={chat._id} style={{ display: "flex", alignItems: "center", marginBottom: 6 }}>
              <button
                style={{
                  flex: 1,
                  textAlign: "left",
                  background: chat._id === activeChatId ? "#9A8C98" : "transparent",
                  color: "#fff",
                  border: "none",
                  padding: 8,
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
                onClick={() => setActiveChatId(chat._id)}
              >
                {chat.title}
              </button>
              <button
                aria-label="Delete chat"
                style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                onClick={() => deleteChat(chat._id)}
              >
                <BinIcon />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div style={{ flex: 1, padding: 20, overflowY: "auto" }}>
        <div style={{ height: "70vh", overflowY: "auto", background: "#e5ddd5", padding: 12, borderRadius: 10, marginBottom: 16 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ textAlign: m.type === "user" ? "right" : "left", margin: "8px 0" }}>
              {m.type === "bot" ? (
                <div style={{
                  display: "inline-block",
                  background: "#fff",
                  borderRadius: 12,
                  padding: "14px",
                  margin: 0,
                  boxShadow: "0 1px 6px rgba(0,0,0,.06)",
                  maxWidth: "90%"
                }}>
                  <pre style={{
                    fontFamily: "inherit",
                    margin: 0,
                    whiteSpace: "pre-wrap",
                    background: "none",
                    padding: 0
                  }}>
                    {m.text}
                  </pre>
                  {m.itinerary && (
                    <div style={{ marginTop: 12 }}>
                      <div><strong>🗓️ Itinerary:</strong></div>
                      {m.itinerary.map(day => (
                        <div key={day.day}>
                          <div><em>Day {day.day}:</em></div>
                          <ul style={{ paddingLeft: 20, marginTop: 4, marginBottom: 8 }}>
                            {day.places.map(p => (
                              <li key={p.name}>
                                <a href={p.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#0066cc" }}>
                                  {p.name} ({p.rating}⭐)
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                  {m.hotels && (
                    <div style={{ marginTop: 8 }}>
                      <div><strong>🏨 Stay Options:</strong></div>
                      <ul style={{ paddingLeft: 20 }}>
                        {m.hotels.length ? m.hotels.map(h => (
                          <li key={h.name}>
                            <a href={h.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#0066cc" }}>
                              {h.name} ({h.rating}⭐)
                            </a>
                          </li>
                        )) : <li>(No hotels found)</li>}
                      </ul>
                    </div>
                  )}
                  {m.restaurants && (
                    <div style={{ marginTop: 8 }}>
                      <div><strong>🍴 Food Spots:</strong></div>
                      <ul style={{ paddingLeft: 20 }}>
                        {m.restaurants.length ? m.restaurants.map(r => (
                          <li key={r.name}>
                            <a href={r.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#0066cc" }}>
                              {r.name} ({r.rating}⭐)
                            </a>
                          </li>
                        )) : <li>(No restaurants found)</li>}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <span style={{
                  display: "inline-block",
                  padding: "8px 14px",
                  borderRadius: 12,
                  background: "#BEE3DB",
                  maxWidth: "90%"
                }}>{m.text}</span>
              )}
            </div>
          ))}
          {loading && <div style={{ fontStyle: "italic" }}>Planning your trip...</div>}
        </div>
        <div style={{ display: "flex" }}>
          <input
            style={{ flex: 1, padding: 10, borderRadius: "6px", border: "1px solid #ccc" }}
            value={input}
            disabled={!activeChatId}
            placeholder={activeChatId ? "Type your message" : "Start or select a chat."}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && sendMessage()}
          />
          <button
            onClick={sendMessage}
            disabled={!activeChatId}
            style={{
              marginLeft: "8px",
              padding: "10px 16px",
              background: "#4A4E69",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer"
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
