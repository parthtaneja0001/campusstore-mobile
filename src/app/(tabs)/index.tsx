import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import StatusMessage from '@/components/StatusMessage';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import type { Category } from '@/types/category';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

export default function HomeScreen() {
  // Controlled search input: the TextInput always shows `searchQuery`.
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const router = useRouter();

  // Live categories from Supabase. If the client is not configured we start
  // straight in the error state instead of "loading" forever.
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(supabase !== null);
  const [error, setError] = useState(supabaseConfigError);

  // Fetch the categories once per mount (empty dependency array).
  useEffect(() => {
    const client = supabase;
    if (!client) return; // config error is already showing

    // Set to false on cleanup, so a reply that arrives after the screen
    // unmounted never updates stale state.
    let active = true;

    const loadCategories = async () => {
      try {
        const { data, error: requestError } = await client
          .from('category')
          .select('id, name, image') // only the fields the card needs
          .order('id', { ascending: true });

        if (!active) return;

        if (requestError) {
          setError(requestError.message);
        } else {
          // Normalize the numeric bigint id to a string for router params.
          setCategoryList(
            (data ?? []).map((row) => ({
              id: String(row.id),
              name: String(row.name),
              image: String(row.image),
            })),
          );
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Network request failed.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  // Navigate to the single dynamic route, passing the tapped category's id.
  const handleCategoryPress = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <View style={styles.screen}>
      {/* Header: dark campus banner that also covers the status-bar area */}
      <SafeAreaView edges={['top']} style={styles.header}>
        {/* Row 1 — brand on the left, campus location on the right */}
        <View style={styles.headerRow}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>CS</Text>
            </View>
            <Text style={styles.appName}>CampusStore</Text>
          </View>

          <View style={styles.locationPill}>
            <Ionicons name="location" size={14} color={Colors.accent} />
            <Text style={styles.locationText}>Hostel Block C</Text>
          </View>
        </View>

        {/* Tagline */}
        <Text style={styles.greeting}>Hey there 👋</Text>
        <Text style={styles.tagline}>Ready for your next class?</Text>

        {/* Search area — controlled with useState */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={Colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles…"
            placeholderTextColor={Colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {/* Clear button only appears when there is something to clear */}
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={10}
              style={styles.clearButton}>
              <Ionicons name="close" size={16} color={Colors.onPrimary} />
            </Pressable>
          )}
        </View>
      </SafeAreaView>

      {/* Scrollable body */}
      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Search preview — shown only when the trimmed query is not empty */}
        {trimmedQuery !== '' && (
          <View style={styles.previewBox}>
            <Ionicons name="sparkles-outline" size={18} color={Colors.primary} />
            <Text style={styles.previewText}>
              Searching for: <Text style={styles.previewQuery}>{trimmedQuery}</Text>
            </Text>
          </View>
        )}

        {/* Quick info chips in a horizontal row */}
        <View style={styles.infoRow}>
          <View style={[styles.infoChip, { backgroundColor: Colors.accentSoft }]}>
            <Ionicons name="time-outline" size={18} color={Colors.text} />
            <Text style={styles.infoLabel}>8 AM – 11 PM</Text>
          </View>
          <View style={[styles.infoChip, { backgroundColor: Colors.primarySoft }]}>
            <Ionicons name="walk-outline" size={18} color={Colors.text} />
            <Text style={styles.infoLabel}>Library Gate</Text>
          </View>
          <View style={[styles.infoChip, { backgroundColor: Colors.dangerSoft }]}>
            <Ionicons name="school-outline" size={18} color={Colors.text} />
            <Text style={styles.infoLabel}>Student prices</Text>
          </View>
        </View>

        {/* Shop by Category section */}
        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>BROWSE THE AISLES</Text>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything a student needs between lectures, labs and late-night study sessions —
            stationery, snacks, study gear, bottles and room essentials, all a short walk from
            your hostel.
          </Text>
        </View>

        {/* Category grid — loading, error and empty states come first */}
        {loading ? (
          <View style={styles.statusWrap}>
            <StatusMessage variant="loading" title="Loading aisles…" message="Fetching the latest catalogue." />
          </View>
        ) : error ? (
          <View style={styles.statusWrap}>
            <StatusMessage variant="error" title="Couldn't load the aisles" message={error} />
          </View>
        ) : categoryList.length === 0 ? (
          <View style={styles.statusWrap}>
            <StatusMessage
              variant="empty"
              title="No aisles yet"
              message="The campus store hasn't published any categories. Check back soon!"
            />
          </View>
        ) : (
          <View style={styles.grid}>
            {categoryList.map((category) => (
              <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
            ))}
          </View>
        )}

        {/* Notice board card */}
        <View style={styles.noticeCard}>
          <View style={styles.noticeIcon}>
            <Ionicons name="megaphone-outline" size={22} color={Colors.text} />
          </View>
          <View style={styles.noticeTextWrap}>
            <Text style={styles.noticeTitle}>Exam week is here</Text>
            <Text style={styles.noticeBody}>
              Highlighters, sticky notes and late-night snacks are fully stocked at the store.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },

  // ---------- Header ----------
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: Fonts.extraBold,
    fontSize: 15,
    color: Colors.text,
  },
  appName: {
    fontFamily: Fonts.extraBold,
    fontSize: 20,
    color: Colors.onPrimary,
    letterSpacing: -0.3,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primaryDark,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  locationText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.onPrimary,
  },
  greeting: {
    fontFamily: Fonts.medium,
    fontSize: 14,
    color: Colors.onPrimaryMuted,
    marginTop: Spacing.xl,
  },
  tagline: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    lineHeight: 32,
    color: Colors.onPrimary,
    marginTop: Spacing.xs,
    letterSpacing: -0.5,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    height: 50,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 15,
    color: Colors.text,
    height: '100%',
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: Colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ---------- Body ----------
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: Spacing.xl,
    paddingBottom: 48,
    gap: Spacing.xxl,
  },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    marginBottom: -Spacing.md,
  },
  previewText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 14,
    color: Colors.text,
  },
  previewQuery: {
    fontFamily: Fonts.bold,
  },
  infoRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  infoChip: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.md,
  },
  infoLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
  },
  section: {
    gap: Spacing.xs,
  },
  sectionEyebrow: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.primary,
  },
  sectionTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 22,
    color: Colors.text,
    letterSpacing: -0.4,
  },
  sectionIntro: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.muted,
    marginTop: Spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.lg,
    marginTop: -Spacing.md,
  },
  statusWrap: {
    marginTop: -Spacing.md,
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noticeIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeTextWrap: {
    flex: 1,
  },
  noticeTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.text,
  },
  noticeBody: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.muted,
    marginTop: 2,
  },
});
