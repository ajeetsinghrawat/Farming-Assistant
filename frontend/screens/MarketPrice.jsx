import { useRef, useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Animated,
  ActivityIndicator,
  RefreshControl,
  Modal,
  ScrollView,
  Platform,
} from "react-native"
import { Picker } from "@react-native-picker/picker"
import { useAuth } from "../AuthContext"
import { LucideIcon, Filter as LucideFilter } from "lucide-react-native"
import { useTranslation } from 'react-i18next';

const { width, height } = Dimensions.get("window")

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
}

const MarketPricesScreen = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("")
  const [prices, setPrices] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [total, setTotal] = useState(0)

  const [selectedState, setSelectedState] = useState("all")
  const [selectedDistrict, setSelectedDistrict] = useState("all")
  const [selectedMarket, setSelectedMarket] = useState("all")
  const [showFilters, setShowFilters] = useState(false)

  const { user } = useAuth()

  const states = [
    { label: t('allStates'), value: "all" },
    { label: "Maharashtra", value: "Maharashtra" },
    { label: "Karnataka", value: "Karnataka" },
    { label: "Tamil Nadu", value: "Tamil Nadu" },
    { label: "Uttar Pradesh", value: "Uttar Pradesh" },
    { label: "Kerela", value: "Kerela" },
  ]

  const districts = [
    { label: t('allDistricts'), value: "all" },
    { label: "Pune", value: "Pune" },
    { label: "Nashik", value: "Nashik" },
    { label: "Nagpur", value: "Nagpur" },
  ]

  const markets = [
    { label: t('allMarkets'), value: "all" },
    { label: "APMC Mumbai", value: "APMC Mumbai" },
    { label: "Pune Market Yard", value: "Pune Market Yard" },
    { label: "Nasik APMC", value: "Nasik APMC" },
  ]

  const animatedValues = useRef({
    header: new Animated.Value(0),
    search: new Animated.Value(0),
    filters: new Animated.Value(0),
    content: new Animated.Value(0),
  }).current

  const getAnimatedStyle = (anim) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
    ],
  })

  const fetchPrices = async (reset = false, customPage = null) => {
    // Wait until user is available
    if (!user) {
      console.log("User not logged in yet. Aborting fetch.");
      return;
    }
  
    try {
      // Set loading states
      if (reset) {
        setRefreshing(true);
        setPage(1);
      } else {
        setLoading(true);
      }
      setError(null);
  
      // Determine which page to fetch
      const fetchPage = reset ? 1 : (customPage !== null ? customPage : page);
  
      // Build query parameters
      const params = [];
      if (searchQuery.trim()) params.push(`commodity=${encodeURIComponent(searchQuery.trim())}`);
      if (selectedState !== "all") params.push(`state=${encodeURIComponent(selectedState)}`);
      if (selectedDistrict !== "all") params.push(`district=${encodeURIComponent(selectedDistrict)}`);
      if (selectedMarket !== "all") params.push(`market=${encodeURIComponent(selectedMarket)}`);
      params.push(`page=${fetchPage}`);
      params.push(`limit=10`);
  
      const query = params.length ? `?${params.join("&")}` : "";
  
      // Get Firebase ID token
      const idToken = await user.getIdToken();
  
      console.log("Fetching prices with query:", query);
      console.log("Fetching prices with query:", query);
  
      // Fetch data from backend
      const res = await fetch(`https://krishi-sakhi-umuz.onrender.com/api/services/prices${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`,
        },
      });
  
      if (!res.ok) {
        throw new Error(`Failed to fetch market prices. Status: ${res.status}`);
      }
  
      const data = await res.json();
  
      // Update state
      setTotal(data.total || 0);
      setHasMore((data.data?.length || 0) === 10 && (fetchPage * 10) < (data.total || 0));
  
      if (reset) {
        setPrices(data.data || []);
      } else {
        setPrices(prev => [...prev, ...(data.data || [])]);
      }
  
      console.log("Prices fetched successfully:", data.data?.length);
  
    } catch (err) {
      console.log("Fetch error:", err);
      setError(t('fetchError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  

  useEffect(() => {
    Animated.stagger(100, [
      Animated.timing(animatedValues.header, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(animatedValues.search, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.spring(animatedValues.filters, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.spring(animatedValues.content, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start()
  }, [])

  useEffect(() => {
    if (user) {
      fetchPrices(true)
    }
  }, [user])

  const handleSearch = () => { setPage(1); fetchPrices(true) }
  const handleFilterApply = () => { setShowFilters(false); setPage(1); fetchPrices(true) }
  const handleLoadMore = () => {
    if (!loading && hasMore && !refreshing) {
      setPage(prev => {
        const nextPage = prev + 1
        fetchPrices(false, nextPage)
        return nextPage
      })
    }
  }
  const handleRefresh = () => { setPage(1); fetchPrices(true) }

  const formatPrice = (price) => {
    if (price === undefined || price === null) return "-"
    const num = typeof price === "string" ? parseInt(price, 10) : price
    if (isNaN(num)) return "-"
    return `₹${num.toLocaleString()}/quintal`
  }

  const renderPriceItem = ({ item }) => (
    <Animated.View style={[styles.priceCard, { opacity: animatedValues.content, transform: [{ translateY: animatedValues.content.interpolate({ inputRange: [0, 1], outputRange: [50, 0] }) }] }]}>
      <View style={styles.priceHeader}>
        <Text style={styles.commodityName}>{item.commodity}</Text>
        <View style={styles.marketBadge}><Text style={styles.marketText}>{item.market}</Text></View>
      </View>
      <View style={styles.priceDetails}>
        <View style={styles.priceRow}>
          <View style={styles.priceItem}><Text style={styles.priceLabel}>{t('minPrice')}</Text><Text style={[styles.priceValue, styles.minPrice]}>{formatPrice(item.min_price)}</Text></View>
          <View style={styles.priceItem}><Text style={styles.priceLabel}>{t('maxPrice')}</Text><Text style={[styles.priceValue, styles.maxPrice]}>{formatPrice(item.max_price)}</Text></View>
        </View>
        <View style={styles.priceRow}>
          <View style={styles.priceItem}><Text style={styles.priceLabel}>{t('modalPrice')}</Text><Text style={[styles.priceValue, styles.modalPrice]}>{formatPrice(item.modal_price)}</Text></View>
          <View style={styles.priceItem}><Text style={styles.priceLabel}>{t('date')}</Text><Text style={styles.dateText}>{item.arrival_date}</Text></View>
        </View>
        <View style={styles.priceRow}>
          <View style={styles.priceItem}><Text style={styles.priceLabel}>{t('variety')}</Text><Text style={styles.priceValue}>{item.variety || "-"}</Text></View>
          <View style={styles.priceItem}><Text style={styles.priceLabel}>{t('grade')}</Text><Text style={styles.priceValue}>{item.grade || "-"}</Text></View>
        </View>
      </View>
      <View style={styles.locationInfo}><Text style={styles.locationText}>{item.district}, {item.state}</Text></View>
    </Animated.View>
  )

  const renderFooter = () => (!loading || refreshing) ? null : (
    <View style={styles.footerLoader}>
      <ActivityIndicator size="small" color={COLORS.leafGreen} />
      <Text style={styles.loadingText}>{t('loadingMore')}</Text>
    </View>
  )

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateEmoji}>📊</Text>
      <Text style={styles.emptyStateTitle}>{t('noPricesFound')}</Text>
      <Text style={styles.emptyStateText}>{error || t('tryDifferentSearch')}</Text>
      {error && <TouchableOpacity style={styles.retryButton} onPress={() => fetchPrices(true)}><Text style={styles.retryButtonText}>{t('tryAgain')}</Text></TouchableOpacity>}
    </View>
  )

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: animatedValues.header }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton}><Text style={styles.backIcon}>←</Text></TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>{t('marketPrices')}</Text>
              <Text style={styles.headerSubtitle}>{t('realTimeCommodityPrices')}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(true)}>
            {/* Use Lucide filter icon */}
            <LucideFilter color={COLORS.leafGreen} size={24} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Search Bar */}
      <Animated.View style={[styles.searchSection, getAnimatedStyle(animatedValues.search)]}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchCommodities')}
            placeholderTextColor={COLORS.slate}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}><Text style={styles.searchIcon}>🔍</Text></TouchableOpacity>
        </View>
      </Animated.View>

      {/* Active Filters */}
      <Animated.View style={[styles.filtersSection, getAnimatedStyle(animatedValues.filters)]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.activeFilters}>
          {(selectedState !== "all" || selectedDistrict !== "all" || selectedMarket !== "all") && (
            <>
              {selectedState !== "all" && (
                <View style={styles.activeFilterTag}><Text style={styles.filterTagText}>{states.find(s => s.value === selectedState)?.label}</Text><TouchableOpacity onPress={() => setSelectedState("all")}><Text style={styles.filterTagClose}>×</Text></TouchableOpacity></View>
              )}
              {selectedDistrict !== "all" && (
                <View style={styles.activeFilterTag}><Text style={styles.filterTagText}>{districts.find(d => d.value === selectedDistrict)?.label}</Text><TouchableOpacity onPress={() => setSelectedDistrict("all")}><Text style={styles.filterTagClose}>×</Text></TouchableOpacity></View>
              )}
              {selectedMarket !== "all" && (
                <View style={styles.activeFilterTag}><Text style={styles.filterTagText}>{markets.find(m => m.value === selectedMarket)?.label}</Text><TouchableOpacity onPress={() => setSelectedMarket("all")}><Text style={styles.filterTagClose}>×</Text></TouchableOpacity></View>
              )}
            </>
          )}
        </ScrollView>
      </Animated.View>

      {/* Content */}
      <FlatList
        data={prices}
        renderItem={renderPriceItem}
        keyExtractor={(_, idx) => idx.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={!loading && renderEmptyState}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.leafGreen]} tintColor={COLORS.leafGreen} />}
      />

      {/* Filters Modal */}
      <Modal visible={showFilters} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowFilters(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('filterPrices')}</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}><Text style={styles.modalClose}>×</Text></TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>{t('state')}</Text>
              <View style={styles.pickerContainer}><Picker selectedValue={selectedState} onValueChange={setSelectedState} style={styles.picker}>{states.map((state) => (<Picker.Item key={state.value} label={state.label} value={state.value} />))}</Picker></View>
            </View>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>{t('district')}</Text>
              <View style={styles.pickerContainer}><Picker selectedValue={selectedDistrict} onValueChange={setSelectedDistrict} style={styles.picker}>{districts.map((district) => (<Picker.Item key={district.value} label={district.label} value={district.value} />))}</Picker></View>
            </View>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>{t('market')}</Text>
              <View style={styles.pickerContainer}><Picker selectedValue={selectedMarket} onValueChange={setSelectedMarket} style={styles.picker}>{markets.map((market) => (<Picker.Item key={market.value} label={market.label} value={market.value} />))}</Picker></View>
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity style={[styles.modalButton, styles.resetButton]} onPress={() => { setSelectedState("all"); setSelectedDistrict("all"); setSelectedMarket("all"); }}><Text style={styles.resetButtonText}>{t('reset')}</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.modalButton, styles.applyButton]} onPress={handleFilterApply}><Text style={styles.applyButtonText}>{t('applyFilters')}</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      {loading && page === 1 && (
        <View style={styles.loadingOverlay}><ActivityIndicator size="large" color={COLORS.leafGreen} /><Text style={styles.loadingOverlayText}>{t('fetchingMarketPrices')}</Text></View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgGradientStart,
  },
  
  // Header Styles (same as SettingsScreen)
  header: {
    backgroundColor: COLORS.white,
    paddingTop: Platform.OS === "ios" ? 50 : StatusBar.currentHeight + 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.charcoal,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.deepForest,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.slate,
    marginTop: 2,
  },
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.cloud,
    borderRadius: 20,
  },
  filterIcon: {
    fontSize: 18,
  },

  // Search Section
  searchSection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: COLORS.white,
  },
  searchContainer: {
    flexDirection: "row",
    backgroundColor: COLORS.cloud,
    borderRadius: 15,
    overflow: "hidden",
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 15,
    fontSize: 16,
    color: COLORS.charcoal,
  },
  searchButton: {
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.leafGreen,
  },
  searchIcon: {
    fontSize: 18,
    color: COLORS.white,
  },

  // Filters Section
  filtersSection: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
  },
  activeFilters: {
    flexDirection: "row",
  },
  activeFilterTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.mintFresh + "30",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.leafGreen,
  },
  filterTagText: {
    fontSize: 12,
    color: COLORS.deepForest,
    fontWeight: "600",
    marginRight: 8,
  },
  filterTagClose: {
    fontSize: 16,
    color: COLORS.deepForest,
    fontWeight: "bold",
  },

  // List Content
  listContent: {
    padding: 20,
    paddingTop: 10,
  },

  // Price Card
  priceCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  priceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  commodityName: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.charcoal,
  },
  marketBadge: {
    backgroundColor: COLORS.lavender + "15",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.lavender,
  },
  marketText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.lavender,
  },
  priceDetails: {
    marginBottom: 15,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  priceItem: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: COLORS.slate,
    marginBottom: 4,
    fontWeight: "500",
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  minPrice: {
    color: COLORS.coral,
  },
  maxPrice: {
    color: COLORS.leafGreen,
  },
  modalPrice: {
    color: COLORS.goldHarvest,
  },
  dateText: {
    fontSize: 14,
    color: COLORS.slate,
    fontWeight: "600",
  },
  locationInfo: {
    borderTopWidth: 1,
    borderTopColor: COLORS.cloud,
    paddingTop: 10,
  },
  locationText: {
    fontSize: 12,
    color: COLORS.slate,
    fontStyle: "italic",
  },

  // Footer Loader
  footerLoader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginLeft: 10,
    color: COLORS.slate,
    fontSize: 14,
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    padding: 40,
    marginTop: 50,
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.charcoal,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.slate,
    textAlign: "center",
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: COLORS.leafGreen,
    borderRadius: 12,
  },
  retryButtonText: {
    color: COLORS.white,
    fontWeight: "600",
    fontSize: 14,
  },

  // Loading Overlay
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.white + "CC",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingOverlayText: {
    marginTop: 12,
    color: COLORS.charcoal,
    fontSize: 14,
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.charcoal,
  },
  modalClose: {
    fontSize: 24,
    color: COLORS.slate,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  filterGroup: {
    marginBottom: 25,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.charcoal,
    marginBottom: 10,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: COLORS.cloud,
    borderRadius: 12,
    overflow: "hidden",
  },
  picker: {
    color: COLORS.charcoal,
  },
  modalActions: {
    flexDirection: "row",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.cloud,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 5,
  },
  resetButton: {
    backgroundColor: COLORS.cloud,
  },
  applyButton: {
    backgroundColor: COLORS.leafGreen,
  },
  resetButtonText: {
    color: COLORS.charcoal,
    fontWeight: "600",
  },
  applyButtonText: {
    color: COLORS.white,
    fontWeight: "600",
  },
})

export default MarketPricesScreen