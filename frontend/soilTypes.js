export const soilTypes = [
    {
      id: 1,
      name: "Sandy Soil",
      value: "sandy",
    //   image: require("../assets/soils/sandy.jpg"),
      description: "Gritty texture, drains quickly",
      properties: ["Good drainage", "Low nutrient retention", "Warms up quickly"],
      suitableFor: ["Carrots", "Potatoes", "Lettuce"],
      color: "#F4A460"
    },
    {
      id: 2,
      name: "Clay Soil",
      value: "clay",
    //   image: require("../assets/soils/clay.jpg"),
      description: "Smooth and sticky when wet",
      properties: ["High nutrient retention", "Poor drainage", "Heavy texture"],
      suitableFor: ["Rice", "Cabbage", "Spinach"],
      color: "#8B4513"
    },
    {
      id: 3,
      name: "Loamy Soil",
      value: "loamy",
    //   image: require("../assets/soils/loamy.jpg"),
      description: "Perfect balance of sand, silt and clay",
      properties: ["Excellent drainage", "High fertility", "Easy to work with"],
      suitableFor: ["Most crops", "Vegetables", "Fruits"],
      color: "#CD853F"
    },
    {
      id: 4,
      name: "Silty Soil",
      value: "silty",
    //   image: require("../assets/soils/silty.jpg"),
      description: "Soft and soapy texture",
      properties: ["Good moisture retention", "Fertile", "Easily compacted"],
      suitableFor: ["Wheat", "Beans", "Root vegetables"],
      color: "#C2B280"
    },
    {
      id: 5,
      name: "Peaty Soil",
      value: "peaty",
    //   image: require("../assets/soils/peaty.jpg"),
      description: "Dark and rich in organic matter",
      properties: ["High acidity", "Good water retention", "Rich in organic matter"],
      suitableFor: ["Acid-loving plants", "Potatoes", "Carrots"],
      color: "#654321"
    },
    {
      id: 6,
      name: "Chalky Soil",
      value: "chalky",
    //   image: require("../assets/soils/chalky.jpg"),
      description: "Light-colored and alkaline",
      properties: ["Alkaline pH", "Poor nutrient retention", "Free-draining"],
      suitableFor: ["Lavender", "Lilac", "Spinach"],
      color: "#F5F5DC"
    }
  ];
  
  export const waterSources = [
    "Well Water",
    "River/Canal",
    "Rainwater Harvesting",
    "Borewell",
    "Municipal Supply",
    "Pond/Lake"
  ];
  
  export const irrigationTypes = [
    "Drip Irrigation",
    "Sprinkler System",
    "Flood Irrigation",
    "Manual Watering",
    "Subsurface Irrigation"
  ];
  
  export const crops = [
    "Rice", "Wheat", "Maize", "Cotton", "Sugarcane", "Groundnut",
    "Soybean", "Pulses", "Vegetables", "Fruits", "Spices", "Flowers"
  ];
  
  export const fertilizers = [
    "Vermicompost", "Farmyard Manure", "Neem Cake", "Chemical Fertilizers",
    "Green Manure", "Biofertilizers", "Bone Meal"
  ];
  
  export const pesticides = [
    "Neem Oil", "Garlic Extract", "Chemical Pesticides", "Bio-pesticides",
    "Botanical Extracts", "Integrated Pest Management"
  ];