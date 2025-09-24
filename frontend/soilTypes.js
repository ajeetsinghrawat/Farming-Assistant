export const soilTypes = [
    {
      id: 1,
      name: "Alluvial Soil",
      value: "alluvial",
      image: require("./assets/soils/alluvial.jpg"),
      description: "Fertile soil found in river basins of Ganga, Brahmaputra, and coastal plains. Widely spread across North India, Assam, West Bengal, Odisha, and parts of Kerala (Kuttanad region).",
      properties: ["High fertility", "Good moisture retention", "Rich in potash but low in nitrogen"],
      suitableFor: ["Rice", "Wheat", "Sugarcane", "Pulses", "Oilseeds"],
      color: "#E5D3B3"
    },
    {
      id: 2,
      name: "Black Soil (Regur Soil)",
      value: "black",
      image: require("./assets/soils/black.jpg"),
      description: "Clayey and moisture-retentive soil found in Deccan Plateau: Maharashtra, Madhya Pradesh, Gujarat, Karnataka, Telangana, and Tamil Nadu.",
      properties: ["High moisture retention", "Rich in lime and iron", "Cracks in dry season"],
      suitableFor: ["Cotton", "Soybean", "Pulses", "Groundnut", "Citrus fruits"],
      color: "#2F2F2F"
    },
    {
      id: 3,
      name: "Red Soil",
      value: "red",
      image: require("./assets/soils/red.jpg"),
      description: "Formed from igneous rocks, found in Tamil Nadu, Karnataka, Andhra Pradesh, Odisha, Chhattisgarh, and Kerala (Palakkad region).",
      properties: ["Porous and loose texture", "Low in nitrogen, phosphorus, humus", "Good drainage"],
      suitableFor: ["Millets", "Pulses", "Groundnut", "Cotton", "Tapioca"],
      color: "#B22222"
    },
    {
      id: 4,
      name: "Laterite Soil",
      value: "laterite",
      image: require("./assets/soils/laterite.jpg"),
      description: "Highly weathered soil rich in iron and aluminum, found in Kerala, Karnataka, Goa, Maharashtra, Odisha, West Bengal, and Meghalaya.",
      properties: ["Acidic in nature", "Low fertility", "Porous texture"],
      suitableFor: ["Tea", "Coffee", "Cashew", "Rubber", "Coconut"],
      color: "#A0522D"
    },
    {
      id: 5,
      name: "Arid Soil",
      value: "arid",
      image: require("./assets/soils/arid.jpg"),
      description: "Sandy soil found in Rajasthan, Gujarat, Haryana, and western Punjab.",
      properties: ["Low moisture retention", "High salt content", "Low humus"],
      suitableFor: ["Bajra (Pearl Millet)", "Jowar (Sorghum)", "Barley", "Cactus cultivation"],
      color: "#DEB887"
    },
    {
      id: 6,
      name: "Mountain/Forest Soil",
      value: "mountain",
      image: require("./assets/soils/mountain.jpg"),
      description: "Found in Himalayan regions, Western Ghats, and hilly regions of Kerala and North-East India.",
      properties: ["Varies with altitude", "Rich in humus", "Good for horticulture"],
      suitableFor: ["Tea", "Coffee", "Spices", "Apples", "Oranges"],
      color: "#556B2F"
    },
    {
      id: 7,
      name: "Peaty & Marshy Soil",
      value: "peaty",
      image: require("./assets/soils/peaty.jpg"),
      description: "Found in Kerala (Kottayam, Alappuzha – Kuttanad region, known as 'Rice Bowl of Kerala'), coastal West Bengal, and Odisha.",
      properties: ["High organic matter", "High moisture", "Acidic in nature"],
      suitableFor: ["Rice", "Jute", "Vegetables", "Coconut"],
      color: "#3B2F2F"
    },
    {
      id: 8,
      name: "Desert Soil",
      value: "desert",
      image: require("./assets/soils/desert.jpg"),
      description: "Found in Thar Desert of Rajasthan, Gujarat, and parts of Haryana.",
      properties: ["Sandy texture", "Poor fertility", "Low moisture"],
      suitableFor: ["Date Palm", "Millets", "Barley", "Drought-resistant crops"],
      color: "#EDC9AF"
    },
  ];
    
  export const waterSources = [
    "Well Water",
    "River/Canal (Ganga, Godavari, Periyar, etc.)",
    "Rainwater Harvesting",
    "Borewell",
    "Municipal Supply",
    "Pond/Lake",
    "Tank Irrigation (common in South India)"
  ];
    
  export const irrigationTypes = [
    "Drip Irrigation (Kerala, Maharashtra, Tamil Nadu)",
    "Sprinkler System",
    "Flood Irrigation (Punjab, UP, Bihar)",
    "Manual Watering",
    "Canal Irrigation",
    "Tank Irrigation"
  ];
    
  export const crops = [
    "Rice", "Wheat", "Maize", "Cotton", "Sugarcane", "Groundnut",
    "Soybean", "Pulses", "Vegetables", "Fruits", "Spices", "Tea", "Coffee", "Rubber", "Coconut"
  ];
    
  export const fertilizers = [
    "Vermicompost", "Farmyard Manure", "Neem Cake", "Chemical Fertilizers",
    "Green Manure", "Biofertilizers", "Bone Meal", "Urea", "DAP", "NPK Mixtures"
  ];
    
  export const pesticides = [
    "Neem Oil", "Garlic Extract", "Chemical Pesticides", "Bio-pesticides",
    "Botanical Extracts", "Integrated Pest Management", "Cow Urine-based Sprays"
  ];
  