import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

export default function HomeScreen() {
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

        {/* Search area (uncontrolled for now — becomes controlled in A2) */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={Colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles…"
            placeholderTextColor={Colors.muted}
          />
        </View>
      </SafeAreaView>

      {/* Scrollable body */}
      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}>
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

  // ---------- Body ----------
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: Spacing.xl,
    paddingBottom: 48,
    gap: Spacing.xxl,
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
