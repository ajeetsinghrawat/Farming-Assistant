import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

const resources = {
  english: {
    translation: {
      // Home Screen
      home: "Home",
      welcomeBack: "Welcome Back",
      goodMorning: "Good Morning",
      dashboard: "Dashboard",
      quickActions: "Quick Actions",

      // Weather
      weatherFeelsLike: "Feels Like",

      // Market
      liveMarketPrices: "Live Market Prices",
      updated: "Updated",
      viewAll: "View All",

      // News
      agriculturalInsights: "Agricultural Insights",
      stayUpdated: "Stay Updated with Latest Trends",
      noNewsAvailable: "No News Available",
      readMore: "Read More",

      // Chatbot Screen
      krishiSakhiAI: "Krishi Sakhi AI",
      yourFarmingAssistant: "Your Farming Assistant",
      noMessagesYet: "No messages yet. Start chatting!",
      askAboutCrops: "Ask about crops, weather, pests, or upload images for analysis 📸",
      askAboutCropsPlaceholder: "Ask about crops, weather, pests...",
      krishiSakhiTyping: "Krishi Sakhi is typing",
      sending: "Sending...",
      shareImage: "Share Image",
      canAnalyze: "I can analyze crop diseases, soil conditions, and more",
      takePhoto: "Take Photo",
      chooseFromGallery: "Choose from Gallery",
      cancel: "Cancel",
      clearChat: "Clear Chat",
      areYouSureClear: "Are you sure you want to clear all chat history?",
      clear: "Clear",
      permissionRequired: "Permission Required",
      cameraPermission: "Camera permission is needed to take photos",
      galleryPermission: "Gallery permission is needed to select images",
      error: "Error",
      failedToSelectImage: "Failed to select image",
      authenticationError: "Authentication Error",
      pleaseLoginToSend: "Please log in to send messages.",
      failedToSendMessage: "Failed to send message. Please try again.",
      pleaseLoginToClear: "Please log in to clear chat.",
      failedToClearChat: "Failed to clear chat",
      activityLogged: "Activity Logged",

      // Activity Screen
      farmActivities: "Farm Activities",
      trackManageOperations: "Track and manage your operations",
      recentActivities: "Recent Activities",
      activitiesFound: "{{count}} activities found",
      allActivities: "All Activities",
      completed: "Completed",
      pending: "Pending",
      highPriority: "High Priority",
      thisWeek: "This Week",
      thisMonth: "This Month",
      thisYear: "This Year",
      recent: "Recent",
      advisory: "Advisory",
      priority: "Priority",
      duration: "Duration",
      hours: "hours",
      viewDetails: "View Details",
      deleteActivity: "Delete Activity",
      areYouSureDelete: "Are you sure you want to delete this activity?",
      delete: "Delete",
      addNewActivity: "Add New Activity",
      activityNamePlaceholder: "Activity Name (e.g., Plowing, Irrigation)",
      description: "Description",
      advisoryNotes: "Advisory Notes (optional)",
      date: "Date",
      time: "Time",
      durationHours: "Duration (hours)",
      category: "Category",
      low: "Low",
      medium: "Medium",
      high: "High",
      landPreparation: "Land Preparation",
      sowing: "Sowing",
      irrigation: "Irrigation",
      fertilization: "Fertilization",
      pestControl: "Pest Control",
      harvesting: "Harvesting",
      soilHealth: "Soil Health",
      addActivity: "Add Activity",
      fillRequiredFields: "Please fill in all required fields",

      // Settings Screen
      settings: "Settings",
      managePreferences: "Manage Your Preferences",
      appearance: "Appearance",
      darkMode: "Dark Mode",
      languageRegion: "Language & Region",
      notifications: "Notifications",
      pushNotifications: "Push Notifications",
      weatherAlerts: "Weather Alerts",
      marketUpdates: "Market Updates",
      edit: "Edit",

      // Common
      save: "Save",
      apply: "Apply",
    },
  },
  hindi: {
    translation: {
      // Home Screen
      home: "होम",
      welcomeBack: "वापसी पर स्वागत है",
      goodMorning: "शुभ प्रभात",
      dashboard: "डैशबोर्ड",
      quickActions: "त्वरित क्रियाएं",

      // Weather
      weatherFeelsLike: "जैसा लगता है",

      // Market
      liveMarketPrices: "लाइव बाजार मूल्य",
      updated: "अपडेट किया गया",
      viewAll: "सभी देखें",

      // News
      agriculturalInsights: "कृषि अंतर्दृष्टि",
      stayUpdated: "नवीनतम रुझानों के साथ अपडेट रहें",
      noNewsAvailable: "कोई समाचार उपलब्ध नहीं",
      readMore: "और पढ़ें",

      // Chatbot Screen
      krishiSakhiAI: "Krishi Sakhi AI",
      yourFarmingAssistant: "आपका खेती सहायक",
      noMessagesYet: "अभी तक कोई संदेश नहीं। चैट शुरू करें!",
      askAboutCrops: "फसलों, मौसम, कीटों के बारे में पूछें, या विश्लेषण के लिए चित्र अपलोड करें 📸",
      askAboutCropsPlaceholder: "फसलों, मौसम, कीटों के बारे में पूछें...",
      krishiSakhiTyping: "Krishi Sakhi टाइप कर रहा है",
      sending: "भेजा जा रहा है...",
      shareImage: "छवि साझा करें",
      canAnalyze: "मैं फसल रोगों, मिट्टी की स्थिति और अधिक का विश्लेषण कर सकता हूँ",
      takePhoto: "फोटो लें",
      chooseFromGallery: "गैलरी से चुनें",
      cancel: "रद्द करें",
      clearChat: "चैट हटाएं",
      areYouSureClear: "क्या आप वाकई सभी चैट इतिहास को हटाना चाहते हैं?",
      clear: "हटाएं",
      permissionRequired: "अनुमति आवश्यक",
      cameraPermission: "फोटो लेने के लिए कैमरा अनुमति की आवश्यकता है",
      galleryPermission: "चित्र चुनने के लिए गैलरी अनुमति की आवश्यकता है",
      error: "त्रुटि",
      failedToSelectImage: "चित्र चुनने में असफल",
      authenticationError: "प्रमाणीकरण त्रुटि",
      pleaseLoginToSend: "संदेश भेजने के लिए कृपया लॉगिन करें।",
      failedToSendMessage: "संदेश भेजने में असफल। कृपया पुनः प्रयास करें।",
      pleaseLoginToClear: "चैट हटाने के लिए कृपया लॉगिन करें।",
      failedToClearChat: "चैट हटाने में असफल",
      activityLogged: "गतिविधि लॉग की गई",

      // Activity Screen
      farmActivities: "कृषि गतिविधियाँ",
      trackManageOperations: "अपनी गतिविधियों को ट्रैक और प्रबंधित करें",
      recentActivities: "हाल की गतिविधियाँ",
      activitiesFound: "{{count}} गतिविधियाँ पाई गईं",
      allActivities: "सभी गतिविधियाँ",
      completed: "पूर्ण",
      pending: "लंबित",
      highPriority: "उच्च प्राथमिकता",
      thisWeek: "इस सप्ताह",
      thisMonth: "इस महीने",
      thisYear: "इस वर्ष",
      recent: "हाल का",
      advisory: "सलाह",
      priority: "प्राथमिकता",
      duration: "अवधि",
      hours: "घंटे",
      viewDetails: "विवरण देखें",
      deleteActivity: "गतिविधि हटाएं",
      areYouSureDelete: "क्या आप वाकई इस गतिविधि को हटाना चाहते हैं?",
      delete: "हटाएं",
      addNewActivity: "नई गतिविधि जोड़ें",
      activityNamePlaceholder: "गतिविधि नाम (जैसे, जुताई, सिंचाई)",
      description: "विवरण",
      advisoryNotes: "सलाह नोट्स (वैकल्पिक)",
      date: "तारीख",
      time: "समय",
      durationHours: "अवधि (घंटे)",
      category: "श्रेणी",
      low: "निम्न",
      medium: "मध्यम",
      high: "उच्च",
      landPreparation: "भूमि तैयारी",
      sowing: "बुवाई",
      irrigation: "सिंचाई",
      fertilization: "उर्वरक उपयोग",
      pestControl: "कीट नियंत्रण",
      harvesting: "फसल कटाई",
      soilHealth: "मिट्टी स्वास्थ्य",
      addActivity: "गतिविधि जोड़ें",
      fillRequiredFields: "कृपया सभी आवश्यक फ़ील्ड भरें",

      // Settings Screen
      settings: "सेटिंग्स",
      managePreferences: "अपनी प्राथमिकताएं प्रबंधित करें",
      appearance: "दिखावट",
      darkMode: "डार्क मोड",
      languageRegion: "भाषा और क्षेत्र",
      notifications: "सूचनाएं",
      pushNotifications: "पुश सूचनाएं",
      weatherAlerts: "मौसम अलर्ट",
      marketUpdates: "बाजार अपडेट",
      edit: "संपादित करें",

      // Common
      save: "सेव करें",
      apply: "लागू करें",
    },
  },
  malayalam: {
    translation: {
      // Home Screen
      home: "ഹോം",
      welcomeBack: "തിരികെ സ്വാഗതം",
      goodMorning: "സുപ്രഭാതം",
      dashboard: "ഡാഷ്ബോർഡ്",
      quickActions: "പെട്ടെന്നുള്ള പ്രവർത്തനങ്ങൾ",

      // Weather
      weatherFeelsLike: "അനുഭവപ്പെടുന്നത്",

      // Market
      liveMarketPrices: "തത്സമയ വിപണി വിലകൾ",
      updated: "അപ്ഡേറ്റ് ചെയ്തത്",
      viewAll: "എല്ലാം കാണുക",

      // News
      agriculturalInsights: "കാർഷിക ഉൾക്കാഴ്ചകൾ",
      stayUpdated: "ഏറ്റവും പുതിയ ട്രെൻഡുകൾക്കൊപ്പം അപ്ഡേറ്റായി നിൽക്കുക",
      noNewsAvailable: "വാർത്തകൾ ലഭ്യമല്ല",
      readMore: "കൂടുതൽ വായിക്കുക",

      // Chatbot Screen
      krishiSakhiAI: "കൃഷി സഖി AI",
      yourFarmingAssistant: "നിങ്ങളുടെ കാർഷിക സഹായി",
      noMessagesYet: "ഇതുവരെ സന്ദേശങ്ങളൊന്നുമില്ല. ചാറ്റിംഗ് ആരംഭിക്കുക!",
      askAboutCrops: "വിളകൾ, കാലാവസ്ഥ, കീടങ്ങൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കുക, അല്ലെങ്കിൽ വിശകലനത്തിനായി ചിത്രങ്ങൾ അപ്ലോഡ് ചെയ്യുക 📸",
      askAboutCropsPlaceholder: "വിളകൾ, കാലാവസ്ഥ, കീടങ്ങൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കുക...",
      krishiSakhiTyping: "കൃഷി സഖി ടൈപ്പ് ചെയ്യുന്നു",
      sending: "അയയ്ക്കുന്നു...",
      shareImage: "ചിത്രം പങ്കിടുക",
      canAnalyze: "എനിക്ക് വിള രോഗങ്ങൾ, മണ്ണിന്റെ അവസ്ഥകൾ എന്നിവയും മറ്റും വിശകലനം ചെയ്യാൻ കഴിയും",
      takePhoto: "ഫോട്ടോ എടുക്കുക",
      chooseFromGallery: "ഗാലറിയിൽ നിന്ന് തിരഞ്ഞെടുക്കുക",
      cancel: "റദ്ദാക്കുക",
      clearChat: "ചാറ്റ് മായ്ക്കുക",
      areYouSureClear: "എല്ലാ ചാറ്റ് ചരിത്രവും മായ്ക്കാൻ നിങ്ങൾ ആഗ്രഹിക്കുന്നുണ്ടോ?",
      clear: "മായ്ക്കുക",
      permissionRequired: "അനുമതി ആവശ്യമാണ്",
      cameraPermission: "ഫോട്ടോകൾ എടുക്കുന്നതിന് ക്യാമറ അനുമതി ആവശ്യമാണ്",
      galleryPermission: "ചിത്രങ്ങൾ തിരഞ്ഞെടുക്കുന്നതിന് ഗാലറി അനുമതി ആവശ്യമാണ്",
      error: "പിശക്",
      failedToSelectImage: "ചിത്രം തിരഞ്ഞെടുക്കുന്നതിൽ പരാജയപ്പെട്ടു",
      authenticationError: "പ്രാമാണീകരണ പിശക്",
      pleaseLoginToSend: "സന്ദേശങ്ങൾ അയയ്ക്കാൻ ദയവായി ലോഗിൻ ചെയ്യുക.",
      failedToSendMessage: "സന്ദേശം അയയ്ക്കുന്നതിൽ പരാജയപ്പെട്ടു. ദയവായി വീണ്ടും ശ്രമിക്കുക.",
      pleaseLoginToClear: "ചാറ്റ് മായ്ക്കുന്നതിന് ദയവായി ലോഗിൻ ചെയ്യുക.",
      failedToClearChat: "ചാറ്റ് മായ്ക്കുന്നതിൽ പരാജയപ്പെട്ടു",
      activityLogged: "പ്രവർത്തനം ലോഗ് ചെയ്തു",

      // Activity Screen
      farmActivities: "കൃഷി പ്രവർത്തനങ്ങൾ",
      trackManageOperations: "നിന്റെ പ്രവർത്തനങ്ങൾ ട്രാക്ക് ചെയ്യുകയും നിയന്ത്രിക്കുകയും ചെയ്യുക",
      recentActivities: "സമീപകാല പ്രവർത്തനങ്ങൾ",
      activitiesFound: "{{count}} പ്രവർത്തനങ്ങൾ കണ്ടെത്തി",
      allActivities: "എല്ലാ പ്രവർത്തനങ്ങളും",
      completed: "നിർവഹിച്ചു",
      pending: "நிலுவையில்",
      highPriority: "ഉയർന്ന മുൻ‌ഗണന",
      thisWeek: "ഈ ആഴ്ച",
      thisMonth: "ഈ മാസം",
      thisYear: "ഈ വർഷം",
      recent: "സമീപകാല",
      advisory: "നിർദ്ദേശം",
      priority: "മുൻ‌ഗണന",
      duration: "കാലാവധി",
      hours: "മണിക്കൂർ",
      viewDetails: "വിശദാംശങ്ങൾ കാണുക",
      deleteActivity: "പ്രവർത്തനം നീക്കം ചെയ്യുക",
      areYouSureDelete: "നിന്റെ ഈ പ്രവർത്തനം നീക്കം ചെയ്യണമെന്ന് ഉറപ്പാണോ?",
      delete: "നീക്കം ചെയ്യുക",
      addNewActivity: "പുതിയ പ്രവർത്തനം ചേർക്കുക",
      activityNamePlaceholder: "പ്രവർത്തനത്തിന്റെ പേര് (ഉദാ., നിലം ഒരുക്കൽ, ഒഴുക്ക്)",
      description: "വിവരണം",
      advisoryNotes: "നിർദ്ദേശങ്ങൾ (വൈകോപ്യം)",
      date: "തീയതി",
      time: "സമയം",
      durationHours: "കാലാവധി (മണിക്കൂർ)",
      category: "വിഭാഗം",
      low: "കുറവ്",
      medium: "ഇടത്തരം",
      high: "ഉയർന്ന",
      landPreparation: "നിലം ഒരുക്കൽ",
      sowing: "വിത്ത് വിതക്കൽ",
      irrigation: "ഒഴുക്ക്",
      fertilization: "നാടൻ ഗോമൂത്ര ഉപയോഗം",
      pestControl: "കീട നിയന്ത്രണം",
      harvesting: "കായ വിളവെടുപ്പ്",
      soilHealth: "മണ്ണിന്റെ ആരോഗ്യം",
      addActivity: "പ്രവർത്തനം ചേർക്കുക",
      fillRequiredFields: "ദയവായി എല്ലാ ആവശ്യമായ ഫീൽഡുകളും പൂരിപ്പിക്കുക",

      // Settings Screen
      settings: "സെറ്റിംഗുകൾ",
      managePreferences: "നിന്റെ മുൻഗണനകൾ നിയന്ത്രിക്കുക",
      appearance: "രൂപം",
      darkMode: "ഇരുണ്ട മോഡ്",
      languageRegion: "ഭാഷയും പ്രദേശവും",
      notifications: "അറിയിപ്പുകൾ",
      pushNotifications: "പുഷ് അറിയിപ്പുകൾ",
      weatherAlerts: "കാലാവസ്ഥാ അലേർട്ടുകൾ",
      marketUpdates: "മാർക്കറ്റ് അപ്ഡേറ്റുകൾ",
      edit: "എഡിറ്റ് ചെയ്യുക",

      // Common
      save: "സേവ് ചെയ്യുക",
      apply: "പ്രയോഗിക്കുക",
    },
  },
};

// Initialize i18n
const initI18n = async () => {
  let savedLanguage = 'malayalam'; // default
  try {
    const storedLanguage = await AsyncStorage.getItem('user-language');
    if (storedLanguage) savedLanguage = storedLanguage;
  } catch (error) {
    console.log('Error loading saved language:', error);
  }

  await i18n.use(initReactI18next).init({
    resources,
    lng: savedLanguage,
    fallbackLng: 'malayalam',
    interpolation: { escapeValue: false },
  });

  return i18n;
};

export const changeLanguage = async (languageCode) => {
  try {
    await AsyncStorage.setItem('user-language', languageCode);
    await i18n.changeLanguage(languageCode);
  } catch (error) {
    console.error('Error changing language:', error);
  }
};

initI18n();

export default i18n;