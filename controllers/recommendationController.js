export const getRecommendations = async (req, res) => {
  try {
    const { destination, interests, budget, duration } = req.body;

    // Static recommendations data
    // Expanded recommendations database
    const recommendationsDb = [
      // Tokyo / Japan
      { name: "TeamLab Borderless", location: "Tokyo, Japan", category: "Art", rating: 4.9, duration: "3 hours", price: "$$", description: "A world of artworks without boundaries, a museum from art collective teamLab." },
      { name: "Robot Restaurant Show", location: "Tokyo, Japan", category: "Entertainment", rating: 4.4, duration: "2 hours", price: "$$$", description: "A high-energy, neon-soaked dinner show with giant robots and dancers." },
      { name: "Tsukiji Outer Market Tour", location: "Tokyo, Japan", category: "Food", rating: 4.8, duration: "3 hours", price: "$$", description: "Explore traditional Japanese food and the freshest sushi in the world." },
      
      // Paris / France
      { name: "Louve Museum Private Tour", location: "Paris, France", category: "Culture", rating: 4.9, duration: "4 hours", price: "$$$", description: "Skip the lines and see the Mona Lisa with an expert art historian." },
      { name: "Seine River Dinner Cruise", location: "Paris, France", category: "Romance", rating: 4.7, duration: "2.5 hours", price: "$$$", description: "Breathtaking views of Paris landmarks while enjoying a 3-course French meal." },
      { name: "Montmartre Artist Workshop", location: "Paris, France", category: "Art", rating: 4.6, duration: "2 hours", price: "$$", description: "Paint your own masterpiece in the historic district of legends like Picasso." },

      // Bali / Indonesia
      { name: "Ubud Monkey Forest Visit", location: "Bali, Indonesia", category: "Nature", rating: 4.5, duration: "2 hours", price: "$", description: "Walk through a sacred sanctuary home to over 700 Balinese long-tailed monkeys." },
      { name: "Tegalalang Rice Terrace Trek", location: "Bali, Indonesia", category: "Adventure", rating: 4.7, duration: "3 hours", price: "Free", description: "Hike through lush green terraces and enjoy the iconic Balinese landscapes." },
      { name: "Balinese Cooking Class", location: "Bali, Indonesia", category: "Food", rating: 4.9, duration: "4 hours", price: "$$", description: "Learn to cook authentic Balinese dishes in a local family compound." },

      // New York / USA
      { name: "Summit One Vanderbilt", location: "New York, USA", category: "Sightseeing", rating: 4.8, duration: "2 hours", price: "$$$", description: "An immersive multi-sensory experience with mirrors and spectacular skyline views." },
      { name: "High Line Walking Tour", location: "New York, USA", category: "Nature", rating: 4.6, duration: "1.5 hours", price: "Free", description: "Walk above the city on a historic elevated rail line converted into a public park." },
      { name: "Broadway Show Experience", location: "New York, USA", category: "Entertainment", rating: 4.9, duration: "3 hours", price: "$$$", description: "Witness the magic of world-class theater in the heart of Times Square." },

      // Generic / Backup
      { name: "Local Street Food Tour", location: "Various", category: "Food", rating: 4.7, duration: "3 hours", price: "$", description: "Discover the hidden gems and local flavors in the city's alleyways." },
      { name: "Sunset Cocktails with a View", location: "Various", category: "Relaxation", rating: 4.8, duration: "2 hours", price: "$$", description: "End your day at the city's most iconic rooftop bar." },
      { name: "Historical Old Town Walk", location: "Various", category: "Culture", rating: 4.6, duration: "2 hours", price: "Free", description: "Learn the secrets and legends of the city's oldest neighborhood." }
    ];

    let results = [...recommendationsDb];

    // 1. Destination Match (Fuzzy)
    if (destination) {
      const destLower = destination.toLowerCase();
      results = results.map(item => ({
        ...item,
        score: item.location.toLowerCase().includes(destLower) ? 100 : (item.location === "Various" ? 50 : 0)
      }));
    } else {
      results = results.map(item => ({ ...item, score: 50 }));
    }

    // 2. Interests Match
    if (interests) {
      const interestList = interests.toLowerCase().split(',').map(i => i.trim());
      results = results.map(item => {
        let bonus = 0;
        interestList.forEach(interest => {
          if (item.category.toLowerCase().includes(interest) || item.description.toLowerCase().includes(interest)) {
            bonus += 30;
          }
        });
        return { ...item, score: item.score + bonus };
      });
    }

    // 3. Budget Filter
    if (budget) {
      const budgetMap = { "Budget-friendly ($)": ["$", "Free"], "Mid-range ($$)": ["$$", "$"], "Luxury ($$$)": ["$$$", "$$"] };
      const allowedPrices = budgetMap[budget] || [];
      results = results.filter(item => item.price === "Various" || allowedPrices.includes(item.price) || item.price === "Free");
    }

    // Sort by Score and Rating
    results.sort((a, b) => (b.score + b.rating) - (a.score + a.rating));

    // Limit and cleanup
    const activities = results.slice(0, 9).map(({ score, ...rest }) => rest);

    res.json({ activities });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
