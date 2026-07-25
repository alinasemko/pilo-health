import React, { useState, useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type Segment = "products" | "professionals";

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  price: string;
  rating: number;
  forConcerns: string[];
  forHairTypes: string[];
  forMetrics: ("scalpHealth" | "moisture" | "hairStrength" | "damage" | "consistency")[];
  icon: string;
  tag?: string;
}

interface Professional {
  id: string;
  name: string;
  title: string;
  specialty: string[];
  location: string;
  rating: number;
  reviews: number;
  icon: string;
  forConcerns: string[];
  forMetrics: ("scalpHealth" | "moisture" | "hairStrength" | "damage" | "consistency")[];
  availability: string;
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Moisture Surge Shampoo", brand: "OlapHair", category: "Cleanse", description: "Sulfate-free hydrating shampoo infused with hyaluronic acid and keratin for dry, brittle hair.", price: "$28", rating: 4.8, forConcerns: ["dryness", "damage"], forHairTypes: ["curly", "coily", "wavy"], forMetrics: ["moisture"], icon: "droplet", tag: "Top Pick" },
  { id: "p2", name: "Scalp Revival Serum", brand: "Briogeo", category: "Treatment", description: "Biotin-enriched serum that stimulates follicles and reduces shedding. Massaged into scalp daily.", price: "$42", rating: 4.7, forConcerns: ["hairloss", "thinning"], forHairTypes: ["straight", "wavy", "curly", "coily"], forMetrics: ["scalpHealth", "hairStrength"], icon: "zap", tag: "Clinical Grade" },
  { id: "p3", name: "Anti-Frizz Serum", brand: "Moroccanoil", category: "Styling", description: "Argan oil-based smoothing serum that tames frizz and adds brilliant shine for up to 72 hours.", price: "$34", rating: 4.9, forConcerns: ["frizz"], forHairTypes: ["wavy", "curly"], forMetrics: ["consistency", "moisture"], icon: "wind", tag: "Best Seller" },
  { id: "p4", name: "Clarifying Scalp Scrub", brand: "Christophe Robin", category: "Treatment", description: "Sea salt and thyme extract exfoliant that removes buildup and balances oily scalps.", price: "$56", rating: 4.6, forConcerns: ["oiliness", "dandruff"], forHairTypes: ["straight", "wavy"], forMetrics: ["scalpHealth"], icon: "target", tag: "Dermatologist Approved" },
  { id: "p5", name: "Bond Repair Treatment", brand: "K18", category: "Treatment", description: "Patented peptide formula that repairs hair bonds in 4 minutes without rinsing.", price: "$75", rating: 4.9, forConcerns: ["damage"], forHairTypes: ["straight", "wavy", "curly", "coily"], forMetrics: ["damage", "hairStrength"], icon: "shield", tag: "Viral" },
  { id: "p6", name: "Dandruff Control Shampoo", brand: "Head & Shoulders", category: "Cleanse", description: "Zinc pyrithione formula that eliminates dandruff flakes and soothes itchy scalp.", price: "$16", rating: 4.5, forConcerns: ["dandruff"], forHairTypes: ["straight", "wavy", "curly", "coily"], forMetrics: ["scalpHealth"], icon: "alert-circle" },
  { id: "p7", name: "Deep Conditioning Mask", brand: "Olaplex", category: "Condition", description: "Intense moisture mask with bond-building technology. Leave for 10 minutes for silky results.", price: "$30", rating: 4.8, forConcerns: ["dryness", "damage", "frizz"], forHairTypes: ["curly", "coily", "wavy"], forMetrics: ["moisture", "damage"], icon: "heart" },
  { id: "p8", name: "Hair Growth Gummies", brand: "Nutrafol", category: "Supplement", description: "Clinically tested biotin, ashwagandha, and saw palmetto blend for visible hair growth.", price: "$88/mo", rating: 4.4, forConcerns: ["hairloss", "thinning", "growth"], forHairTypes: ["straight", "wavy", "curly", "coily"], forMetrics: ["hairStrength", "scalpHealth"], icon: "plus-circle", tag: "Clinical Study" },
  { id: "p9", name: "Silk Sleep Bonnet", brand: "Slip", category: "Protect", description: "Grade 6A mulberry silk bonnet that reduces nighttime friction and preserves moisture.", price: "$39", rating: 4.7, forConcerns: ["damage", "frizz", "dryness"], forHairTypes: ["curly", "coily"], forMetrics: ["damage", "moisture"], icon: "moon" },
  { id: "p10", name: "Protein Strength Treatment", brand: "ApHogee", category: "Treatment", description: "Two-step protein treatment that rebuilds weakened strands and restores elasticity.", price: "$22", rating: 4.6, forConcerns: ["damage", "thinning"], forHairTypes: ["curly", "coily", "wavy"], forMetrics: ["hairStrength", "damage"], icon: "layers" },
  { id: "p11", name: "Scalp Microbiome Tonic", brand: "Gallinée", category: "Treatment", description: "Prebiotic and probiotic formula that balances the scalp microbiome for long-term health.", price: "$48", rating: 4.5, forConcerns: ["dandruff", "oiliness"], forHairTypes: ["straight", "wavy", "curly", "coily"], forMetrics: ["scalpHealth", "consistency"], icon: "sun" },
  { id: "p12", name: "Leave-In Hydration Mist", brand: "Cantu", category: "Condition", description: "Lightweight coconut oil mist that seals in moisture throughout the day without weighing hair down.", price: "$9", rating: 4.7, forConcerns: ["dryness", "frizz"], forHairTypes: ["curly", "coily", "wavy"], forMetrics: ["moisture", "consistency"], icon: "cloud-rain" },
];

const PROFESSIONALS: Professional[] = [
  { id: "pr1", name: "Dr. Sarah Chen", title: "Trichologist", specialty: ["scalp analysis", "hair loss", "alopecia"], location: "New York, NY", rating: 4.9, reviews: 142, icon: "user-check", forConcerns: ["hairloss", "thinning", "dandruff"], forMetrics: ["scalpHealth", "hairStrength"], availability: "Accepting new patients" },
  { id: "pr2", name: "Marcus Williams", title: "Licensed Cosmetologist", specialty: ["textured hair", "natural hair care", "loc maintenance"], location: "Atlanta, GA", rating: 4.8, reviews: 89, icon: "scissors", forConcerns: ["frizz", "dryness", "damage"], forMetrics: ["moisture", "damage", "consistency"], availability: "Booking 2 weeks out" },
  { id: "pr3", name: "Dr. Priya Sharma", title: "Dermatologist (Hair & Scalp)", specialty: ["seborrheic dermatitis", "psoriasis", "scalp conditions"], location: "Chicago, IL", rating: 4.9, reviews: 203, icon: "activity", forConcerns: ["dandruff", "oiliness", "hairloss"], forMetrics: ["scalpHealth"], availability: "Telehealth available" },
  { id: "pr4", name: "Isabella Torres", title: "Curl Specialist", specialty: ["curly hair systems", "hydration therapy", "curl definition"], location: "Miami, FL", rating: 4.7, reviews: 67, icon: "feather", forConcerns: ["frizz", "dryness", "damage"], forMetrics: ["moisture", "consistency"], availability: "Available this week" },
  { id: "pr5", name: "The Hair Wellness Clinic", title: "Hair Clinic", specialty: ["PRP therapy", "laser treatment", "trichology"], location: "Los Angeles, CA", rating: 4.8, reviews: 318, icon: "home", forConcerns: ["hairloss", "thinning", "damage"], forMetrics: ["hairStrength", "damage", "scalpHealth"], availability: "3 locations" },
  { id: "pr6", name: "Aisha Johnson", title: "Natural Hair Consultant", specialty: ["transition coaching", "protective styles", "scalp health"], location: "Houston, TX", rating: 4.9, reviews: 51, icon: "user", forConcerns: ["dryness", "thinning", "growth"], forMetrics: ["moisture", "hairStrength"], availability: "Virtual consultations" },
];

type MetricKey = "scalpHealth" | "moisture" | "hairStrength" | "damage" | "consistency";

const METRIC_LABELS: Record<MetricKey, string> = {
  scalpHealth: "Scalp Health",
  moisture: "Moisture",
  hairStrength: "Hair Strength",
  damage: "Damage",
  consistency: "Consistency",
};

function getWeakMetrics(analysis: { scalpHealth: number; moisture: number; hairStrength: number; damage: number; consistency: number } | undefined, threshold = 60): MetricKey[] {
  if (!analysis) return [];
  return (Object.keys(METRIC_LABELS) as MetricKey[]).filter(
    (k) => analysis[k] < threshold
  );
}

function getInsightReasons(
  item: { forMetrics: MetricKey[]; forConcerns: string[] },
  weakMetrics: MetricKey[],
  concerns: string[]
): string[] {
  const reasons: string[] = [];
  item.forMetrics.forEach((m) => {
    if (weakMetrics.includes(m)) reasons.push(`Low ${METRIC_LABELS[m]}`);
  });
  item.forConcerns.forEach((c) => {
    if (concerns.includes(c)) reasons.push(c.charAt(0).toUpperCase() + c.slice(1));
  });
  return [...new Set(reasons)].slice(0, 2);
}

export default function ShopScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, analyses } = useApp();
  const [segment, setSegment] = useState<Segment>("products");
  const [searchQuery, setSearchQuery] = useState("");

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const latestAnalysis = analyses[0];
  const concerns = profile?.concerns ?? [];
  const hairType = profile?.hairType ?? "straight";
  const weakMetrics = getWeakMetrics(latestAnalysis);

  const scoreColor =
    !latestAnalysis ? colors.mutedForeground
      : latestAnalysis.score >= 75 ? colors.success
      : latestAnalysis.score >= 55 ? "#F5A623"
      : colors.destructive;

  const rankedProducts = useMemo(() => {
    return [...PRODUCTS]
      .map((p) => {
        let score = 0;
        p.forMetrics.forEach((m) => { if (weakMetrics.includes(m)) score += 3; });
        concerns.forEach((c) => { if (p.forConcerns.includes(c)) score += 2; });
        if (p.forHairTypes.includes(hairType)) score += 1;
        const reasons = getInsightReasons(p, weakMetrics, concerns);
        return { ...p, relevance: score, reasons };
      })
      .sort((a, b) => b.relevance - a.relevance);
  }, [weakMetrics, concerns, hairType]);

  const rankedPros = useMemo(() => {
    return [...PROFESSIONALS]
      .map((p) => {
        let score = 0;
        p.forMetrics.forEach((m) => { if (weakMetrics.includes(m)) score += 3; });
        concerns.forEach((c) => { if (p.forConcerns.includes(c)) score += 2; });
        if (latestAnalysis && latestAnalysis.score < 50) score += 2;
        const reasons = getInsightReasons(p, weakMetrics, concerns);
        return { ...p, relevance: score, reasons };
      })
      .sort((a, b) => b.relevance - a.relevance);
  }, [weakMetrics, concerns, latestAnalysis]);

  const q = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!q) return rankedProducts;
    return rankedProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.forConcerns.some((c) => c.toLowerCase().includes(q))
    );
  }, [rankedProducts, q]);

  const filteredPros = useMemo(() => {
    if (!q) return rankedPros;
    return rankedPros.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.specialty.some((s) => s.toLowerCase().includes(q)) ||
        p.forConcerns.some((c) => c.toLowerCase().includes(q))
    );
  }, [rankedPros, q]);

  const topProducts = q ? filteredProducts : filteredProducts.slice(0, 3);
  const otherProducts = q ? [] : filteredProducts.slice(3);

  const hasInsights = latestAnalysis && weakMetrics.length > 0;
  const isSearching = q.length > 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad + 100, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Discover</Text>
      <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
        {latestAnalysis ? "Curated from your latest hair scan" : "Curated for your hair profile"}
      </Text>

      <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder={segment === "products" ? "Search products, brands, ingredients…" : "Search professionals, specialties, location…"}
          placeholderTextColor={colors.mutedForeground}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          clearButtonMode="while-editing"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="x-circle" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {latestAnalysis && !isSearching && (
        <View style={[styles.scoreInsightCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.scoreInsightTop}>
            <View>
              <Text style={[styles.scoreInsightLabel, { color: colors.mutedForeground }]}>Your Hair Score</Text>
              <Text style={[styles.scoreInsightValue, { color: scoreColor }]}>{latestAnalysis.score} / 100</Text>
            </View>
            <View style={styles.metricPills}>
              {(["scalpHealth", "moisture", "hairStrength", "damage"] as MetricKey[]).map((m) => {
                const val = latestAnalysis[m as keyof typeof latestAnalysis] as number;
                const isWeak = val < 60;
                return (
                  <View
                    key={m}
                    style={[
                      styles.metricPill,
                      {
                        backgroundColor: isWeak ? colors.destructive + "22" : colors.muted,
                        borderColor: isWeak ? colors.destructive + "55" : colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.metricDot,
                        { backgroundColor: isWeak ? colors.destructive : colors.success },
                      ]}
                    />
                    <Text
                      style={[
                        styles.metricPillText,
                        { color: isWeak ? colors.destructive : colors.mutedForeground },
                      ]}
                    >
                      {METRIC_LABELS[m]} {val}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
          {hasInsights && (
            <View style={[styles.insightRow, { borderTopColor: colors.border }]}>
              <Feather name="zap" size={12} color={colors.primary} />
              <Text style={[styles.insightText, { color: colors.mutedForeground }]}>
                Recommendations below are prioritised for your{" "}
                {weakMetrics.map((m) => METRIC_LABELS[m].toLowerCase()).join(", ")} needs
              </Text>
            </View>
          )}
        </View>
      )}

      <View style={[styles.segControl, { backgroundColor: colors.muted }]}>
        {(["products", "professionals"] as Segment[]).map((seg) => (
          <TouchableOpacity
            key={seg}
            style={[
              styles.segBtn,
              segment === seg && {
                backgroundColor: colors.card,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.08,
                shadowRadius: 4,
                elevation: 2,
              },
            ]}
            onPress={() => { setSegment(seg); setSearchQuery(""); }}
          >
            <Feather
              name={seg === "products" ? "shopping-bag" : "users"}
              size={14}
              color={segment === seg ? colors.primary : colors.mutedForeground}
            />
            <Text
              style={[
                styles.segBtnText,
                { color: segment === seg ? colors.foreground : colors.mutedForeground },
              ]}
            >
              {seg === "products" ? "Products" : "Professionals"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {segment === "products" && (
        <>
          {isSearching ? (
            filteredProducts.length > 0 ? (
              <>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  {filteredProducts.length} result{filteredProducts.length !== 1 ? "s" : ""} for "{searchQuery.trim()}"
                </Text>
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} colors={colors} />
                ))}
              </>
            ) : (
              <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Feather name="search" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No products found</Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  Try searching for a brand, ingredient, or concern like "dryness" or "Olaplex"
                </Text>
              </View>
            )
          ) : (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {hasInsights ? "Best Matches for Your Hair" : "Top Picks for You"}
              </Text>
              {topProducts.map((p) => (
                <ProductCard key={p.id} product={p} colors={colors} />
              ))}
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>More Recommendations</Text>
              {otherProducts.map((p) => (
                <ProductCard key={p.id} product={p} colors={colors} compact />
              ))}
            </>
          )}
        </>
      )}

      {segment === "professionals" && (
        <>
          {isSearching ? (
            filteredPros.length > 0 ? (
              <>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  {filteredPros.length} result{filteredPros.length !== 1 ? "s" : ""} for "{searchQuery.trim()}"
                </Text>
                {filteredPros.map((p) => (
                  <ProfessionalCard key={p.id} pro={p} colors={colors} />
                ))}
              </>
            ) : (
              <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Feather name="search" size={28} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No professionals found</Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  Try searching by name, specialty, or location like "trichologist" or "New York"
                </Text>
              </View>
            )
          ) : (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {latestAnalysis && latestAnalysis.score < 50
                  ? "Specialists — Attention Recommended"
                  : "Recommended Professionals"}
              </Text>
              {rankedPros.map((p) => (
                <ProfessionalCard key={p.id} pro={p} colors={colors} />
              ))}
            </>
          )}
          <View style={[styles.disclaimerBox, { backgroundColor: colors.muted }]}>
            <Feather name="info" size={12} color={colors.mutedForeground} />
            <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
              These are illustrative recommendations. Always verify credentials and consult professionals directly.
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

function ReasonBadges({ reasons, colors }: { reasons: string[]; colors: any }) {
  if (reasons.length === 0) return null;
  return (
    <View style={styles.reasonRow}>
      {reasons.map((r) => (
        <View key={r} style={[styles.reasonBadge, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "44" }]}>
          <Feather name="check-circle" size={9} color={colors.primary} />
          <Text style={[styles.reasonText, { color: colors.primary }]}>{r}</Text>
        </View>
      ))}
    </View>
  );
}

function ProductCard({
  product,
  colors,
  compact,
}: {
  product: Product & { relevance: number; reasons: string[] };
  colors: any;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <View style={[styles.compactCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.compactIcon, { backgroundColor: colors.secondary }]}>
          <Feather name={product.icon as keyof typeof Feather.glyphMap} size={16} color={colors.primary} />
        </View>
        <View style={styles.compactInfo}>
          <Text style={[styles.compactName, { color: colors.foreground }]}>{product.name}</Text>
          <Text style={[styles.compactBrand, { color: colors.mutedForeground }]}>
            {product.brand} · {product.category}
          </Text>
          {product.reasons.length > 0 && (
            <ReasonBadges reasons={product.reasons} colors={colors} />
          )}
        </View>
        <View style={styles.compactRight}>
          <Text style={[styles.price, { color: colors.primary }]}>{product.price}</Text>
          <View style={styles.ratingRow}>
            <Feather name="star" size={10} color={colors.accent} />
            <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>{product.rating}</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.productHeader}>
        <View style={[styles.productIcon, { backgroundColor: colors.secondary }]}>
          <Feather name={product.icon as keyof typeof Feather.glyphMap} size={22} color={colors.primary} />
        </View>
        <View style={styles.productMeta}>
          {product.tag && (
            <View style={[styles.tag, { backgroundColor: colors.accent }]}>
              <Text style={styles.tagText}>{product.tag}</Text>
            </View>
          )}
          <Text style={[styles.productName, { color: colors.foreground }]}>{product.name}</Text>
          <Text style={[styles.productBrand, { color: colors.mutedForeground }]}>
            {product.brand} · {product.category}
          </Text>
        </View>
        <Text style={[styles.price, { color: colors.primary }]}>{product.price}</Text>
      </View>
      <Text style={[styles.productDesc, { color: colors.mutedForeground }]}>{product.description}</Text>
      <View style={styles.productFooter}>
        <View style={styles.ratingRow}>
          <Feather name="star" size={12} color={colors.accent} />
          <Text style={[styles.ratingText, { color: colors.foreground }]}>{product.rating} / 5</Text>
        </View>
        <ReasonBadges reasons={product.reasons} colors={colors} />
      </View>
    </View>
  );
}

function ProfessionalCard({
  pro,
  colors,
}: {
  pro: Professional & { relevance: number; reasons: string[] };
  colors: any;
}) {
  return (
    <View style={[styles.proCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.proHeader}>
        <View style={[styles.proAvatar, { backgroundColor: colors.secondary }]}>
          <Feather name={pro.icon as keyof typeof Feather.glyphMap} size={22} color={colors.primary} />
        </View>
        <View style={styles.proInfo}>
          <Text style={[styles.proName, { color: colors.foreground }]}>{pro.name}</Text>
          <Text style={[styles.proTitle, { color: colors.primary }]}>{pro.title}</Text>
          <View style={styles.proLocation}>
            <Feather name="map-pin" size={11} color={colors.mutedForeground} />
            <Text style={[styles.proLocationText, { color: colors.mutedForeground }]}>{pro.location}</Text>
          </View>
        </View>
        <View style={styles.proRating}>
          <View style={styles.ratingRow}>
            <Feather name="star" size={12} color={colors.accent} />
            <Text style={[styles.ratingText, { color: colors.foreground }]}>{pro.rating}</Text>
          </View>
          <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>{pro.reviews} reviews</Text>
        </View>
      </View>
      {pro.reasons.length > 0 && (
        <ReasonBadges reasons={pro.reasons} colors={colors} />
      )}
      <View style={styles.specialties}>
        {pro.specialty.map((s) => (
          <View key={s} style={[styles.specialtyTag, { backgroundColor: colors.muted }]}>
            <Text style={[styles.specialtyText, { color: colors.mutedForeground }]}>{s}</Text>
          </View>
        ))}
      </View>
      <View style={[styles.availabilityRow, { borderTopColor: colors.border }]}>
        <View style={[styles.availDot, { backgroundColor: colors.success }]} />
        <Text style={[styles.availText, { color: colors.success }]}>{pro.availability}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontFamily: "Inter_700Bold", fontSize: 26, marginBottom: 4 },
  pageSubtitle: { fontFamily: "Inter_400Regular", fontSize: 14, marginBottom: 16 },

  scoreInsightCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 18,
  },
  scoreInsightTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  scoreInsightLabel: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 2 },
  scoreInsightValue: { fontFamily: "Inter_700Bold", fontSize: 26 },
  metricPills: { flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 5, justifyContent: "flex-end" },
  metricPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  metricDot: { width: 5, height: 5, borderRadius: 2.5 },
  metricPillText: { fontFamily: "Inter_500Medium", fontSize: 10 },
  insightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  insightText: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17, flex: 1 },

  segControl: { flexDirection: "row", borderRadius: 12, padding: 4, marginBottom: 20, gap: 4 },
  segBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 10, borderRadius: 10, gap: 6 },
  segBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 16, marginBottom: 12 },

  productCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  productHeader: { flexDirection: "row", gap: 12, marginBottom: 10 },
  productIcon: { width: 50, height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  productMeta: { flex: 1 },
  tag: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 4 },
  tagText: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: "#fff" },
  productName: { fontFamily: "Inter_600SemiBold", fontSize: 15, marginBottom: 2 },
  productBrand: { fontFamily: "Inter_400Regular", fontSize: 12 },
  price: { fontFamily: "Inter_700Bold", fontSize: 15 },
  productDesc: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19, marginBottom: 10 },
  productFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },

  compactCard: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 8, gap: 12 },
  compactIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  compactInfo: { flex: 1 },
  compactName: { fontFamily: "Inter_600SemiBold", fontSize: 13, marginBottom: 2 },
  compactBrand: { fontFamily: "Inter_400Regular", fontSize: 11, marginBottom: 4 },
  compactRight: { alignItems: "flex-end", gap: 3 },

  reasonRow: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 4 },
  reasonBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  reasonText: { fontFamily: "Inter_500Medium", fontSize: 10 },

  proCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  proHeader: { flexDirection: "row", gap: 12, marginBottom: 10 },
  proAvatar: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  proInfo: { flex: 1 },
  proName: { fontFamily: "Inter_700Bold", fontSize: 15, marginBottom: 2 },
  proTitle: { fontFamily: "Inter_600SemiBold", fontSize: 12, marginBottom: 3 },
  proLocation: { flexDirection: "row", alignItems: "center", gap: 3 },
  proLocationText: { fontFamily: "Inter_400Regular", fontSize: 11 },
  proRating: { alignItems: "flex-end" },
  reviewCount: { fontFamily: "Inter_400Regular", fontSize: 10, marginTop: 2 },
  specialties: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10, marginTop: 8 },
  specialtyTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  specialtyText: { fontFamily: "Inter_400Regular", fontSize: 11 },
  availabilityRow: { flexDirection: "row", alignItems: "center", paddingTop: 10, borderTopWidth: 1, gap: 6 },
  availDot: { width: 7, height: 7, borderRadius: 3.5 },
  availText: { fontFamily: "Inter_500Medium", fontSize: 12 },

  disclaimerBox: { flexDirection: "row", padding: 12, borderRadius: 12, gap: 8, marginTop: 8 },
  disclaimer: { fontFamily: "Inter_400Regular", fontSize: 11, lineHeight: 16, flex: 1 },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    padding: 0,
  },

  emptyState: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 28,
    alignItems: "center",
    gap: 10,
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
