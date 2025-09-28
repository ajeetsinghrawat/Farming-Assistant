import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Platform,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import '../i18n'; // Import our i18n configuration

const { width, height } = Dimensions.get('window');

// Modern Agricultural Color Palette
const COLORS = {
  deepForest: "#0A4D3C",
  leafGreen: "#16A34A",
  mintFresh: "#86EFAC",
  charcoal: "#1F2937",
  slate: "#64748B",
  cloud: "#F1F5F9",
  white: "#FFFFFF",
  goldHarvest: "#FCD34D",
  skyBlue: "#38BDF8",
  coral: "#FB7185",
  lavender: "#C084FC",
  bgGradientStart: "#FAFAFA",
  bgGradientEnd: "#F3F4F6",
};

// Agriculture Learning Categories with Indian YouTube Videos - using translation keys
const getLearningCategories = (t) => [
  {
    id: 1,
    title: t('cropManagement'),
    icon: "leaf",
    color: COLORS.leafGreen,
    gradient: [COLORS.leafGreen, COLORS.mintFresh],
    videos: [
      {
        id: "v1",
        title: t('modernWheatFarming'),
        youtubeId: "dQw4w9WgXcQ", // Replace with actual video IDs
        channel: t('krishiJagran'),
        duration: "12:45",
        views: "2.3M"
      },
      {
        id: "v2",
        title: t('riceCultivation'),
        youtubeId: "dQw4w9WgXcQ",
        channel: t('indiaAgricultureTV'),
        duration: "18:30",
        views: "1.8M"
      },
      {
        id: "v3",
        title: t('sugarcaneFarming'),
        youtubeId: "dQw4w9WgXcQ",
        channel: t('kisanTak'),
        duration: "15:22",
        views: "950K"
      }
    ]
  },
  {
    id: 2,
    title: t('soilHealth'),
    icon: "earth",
    color: "#8B4513",
    gradient: ["#8B4513", "#D2B48C"],
    videos: [
      {
        id: "v4",
        title: t('soilTesting'),
        youtubeId: "dQw4w9WgXcQ",
        channel: t('soilScienceIndia'),
        duration: "14:15",
        views: "1.2M"
      },
      {
        id: "v5",
        title: t('organicSoilImprovement'),
        youtubeId: "dQw4w9WgXcQ",
        channel: t('greenAgriculture'),
        duration: "20:40",
        views: "800K"
      },
      {
        id: "v6",
        title: t('compostingTechniques'),
        youtubeId: "dQw4w9WgXcQ",
        channel: t('organicFarmingIndia'),
        duration: "16:55",
        views: "1.5M"
      }
    ]
  },
  {
    id: 3,
    title: t('waterManagement'),
    icon: "water",
    color: COLORS.skyBlue,
    gradient: [COLORS.skyBlue, "#7DD3FC"],
    videos: [
      {
        id: "v7",
        title: t('dripIrrigation'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Water Management India",
        duration: "22:10",
        views: "2.1M"
      },
      {
        id: "v8",
        title: t('rainwaterHarvesting'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Sustainable Farming",
        duration: "17:35",
        views: "1.3M"
      },
      {
        id: "v9",
        title: t('sprinklerIrrigation'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Modern Irrigation",
        duration: "19:20",
        views: "900K"
      }
    ]
  },
  {
    id: 4,
    title: t('pestControl'),
    icon: "bug",
    color: COLORS.coral,
    gradient: [COLORS.coral, "#FBBF24"],
    videos: [
      {
        id: "v10",
        title: t('naturalPestControl'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Bio Pest Control",
        duration: "25:45",
        views: "1.7M"
      },
      {
        id: "v11",
        title: t('ipmStrategies'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Agricultural Science",
        duration: "18:15",
        views: "1.1M"
      },
      {
        id: "v12",
        title: t('cropDiseaseId'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Plant Pathology India",
        duration: "21:30",
        views: "850K"
      }
    ]
  },
  {
    id: 5,
    title: t('modernTechnology'),
    icon: "hardware-chip",
    color: COLORS.lavender,
    gradient: [COLORS.lavender, "#DDD6FE"],
    videos: [
      {
        id: "v13",
        title: t('smartFarmingIot'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Tech Agriculture",
        duration: "28:20",
        views: "950K"
      },
      {
        id: "v14",
        title: t('droneUsage'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "AgriTech India",
        duration: "23:45",
        views: "1.4M"
      },
      {
        id: "v15",
        title: t('precisionAgriculture'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Future Farming",
        duration: "26:10",
        views: "720K"
      }
    ]
  },
  {
    id: 6,
    title: t('organicFarming'),
    icon: "leaf-outline",
    color: "#059669",
    gradient: ["#059669", "#34D399"],
    videos: [
      {
        id: "v16",
        title: t('organicCertification'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Organic India",
        duration: "19:55",
        views: "1.6M"
      },
      {
        id: "v17",
        title: t('naturalFertilizer'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Organic Solutions",
        duration: "24:30",
        views: "2.2M"
      },
      {
        id: "v18",
        title: t('biodynamicFarming'),
        youtubeId: "dQw4w9WgXcQ",
        channel: "Sustainable Agriculture",
        duration: "31:15",
        views: "680K"
      }
    ]
  }
];

export default function LearningScreen() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Get translated categories
  const learningCategories = getLearningCategories(t);

  const openVideo = (video) => {
    setSelectedVideo(video);
    setShowVideoModal(true);
  };

  const closeVideo = () => {
    setShowVideoModal(false);
    setSelectedVideo(null);
  };

  const renderCategoryCard = (category) => (
    <TouchableOpacity
      key={category.id}
      style={styles.categoryCard}
      onPress={() => setSelectedCategory(category)}
    >
      <LinearGradient
        colors={category.gradient}
        style={styles.categoryGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Ionicons 
          name={category.icon} 
          size={32} 
          color={COLORS.white} 
          style={styles.categoryIcon}
        />
        <Text style={styles.categoryTitle}>{category.title}</Text>
        <Text style={styles.videoCount}>{category.videos.length} {t('videos')}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderVideoCard = (video) => (
    <TouchableOpacity
      key={video.id}
      style={styles.videoCard}
      onPress={() => openVideo(video)}
    >
      <View style={styles.videoThumbnail}>
        <Ionicons name="play-circle" size={40} color={COLORS.white} />
        <Text style={styles.videoDuration}>{video.duration}</Text>
      </View>
      <View style={styles.videoInfo}>
        <Text style={styles.videoTitle} numberOfLines={2}>{video.title}</Text>
        <View style={styles.videoMeta}>
          <Text style={styles.videoChannel}>{video.channel}</Text>
          <Text style={styles.videoViews}>{video.views} views</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (selectedCategory) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => setSelectedCategory(null)}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{selectedCategory.title}</Text>
          </View>
        </View>

        {/* Videos List */}
        <ScrollView 
          style={styles.videosContainer}
          showsVerticalScrollIndicator={false}
        >
          {selectedCategory.videos.map(renderVideoCard)}
        </ScrollView>

        {/* Video Modal */}
        <Modal
          visible={showVideoModal}
          animationType="slide"
          onRequestClose={closeVideo}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={closeVideo}
              >
                <Ionicons name="close" size={28} color={COLORS.white} />
              </TouchableOpacity>
            </View>
            {selectedVideo && (
              <WebView
                style={styles.webview}
                source={{
                  uri: `https://www.youtube.com/embed/${selectedVideo.youtubeId}?autoplay=1&rel=0&showinfo=0&controls=1`
                }}
                allowsFullscreenVideo
                mediaPlaybackRequiresUserAction={false}
              />
            )}
            {selectedVideo && (
              <View style={styles.videoDetails}>
                <Text style={styles.modalVideoTitle}>{selectedVideo.title}</Text>
                <Text style={styles.modalVideoChannel}>by {selectedVideo.channel}</Text>
              </View>
            )}
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      
      {/* Header */}
      <View style={styles.mainHeader}>
        <Text style={styles.mainTitle}>{t('learningHub')}</Text>
        <Text style={styles.description}>{t('learningHubSubtitle')}</Text>
      </View>

      {/* Categories Grid */}
      <ScrollView 
        style={styles.categoriesContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.categoriesGrid}>
          {learningCategories.map(renderCategoryCard)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgGradientStart,
  },
  mainHeader: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : StatusBar.currentHeight + 10,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.charcoal,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: COLORS.slate,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 20,
  },
  categoriesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  categoryCard: {
    width: (width - 48) / 2,
    height: 160,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  categoryGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: {
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 4,
  },
  videoCount: {
    fontSize: 11,
    color: COLORS.white,
    textAlign: 'center',
    opacity: 0.8,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : StatusBar.currentHeight + 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  videosContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  videoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginVertical: 8,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  videoThumbnail: {
    width: 120,
    height: 80,
    backgroundColor: COLORS.slate,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  videoDuration: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: COLORS.white,
    fontSize: 10,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  videoInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.charcoal,
    lineHeight: 20,
  },
  videoMeta: {
    marginTop: 8,
  },
  videoChannel: {
    fontSize: 12,
    color: COLORS.leafGreen,
    fontWeight: '500',
  },
  videoViews: {
    fontSize: 12,
    color: COLORS.slate,
    marginTop: 2,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.charcoal,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 16,
  },
  closeButton: {
    padding: 8,
  },
  webview: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  videoDetails: {
    padding: 20,
    backgroundColor: COLORS.charcoal,
  },
  modalVideoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
  },
  modalVideoChannel: {
    fontSize: 14,
    color: COLORS.slate,
  },
});