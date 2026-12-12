import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import StatusMessage from '@/components/StatusMessage';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import type { Category } from '@/types/category';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

// Static campus tips shown below the aisles.
const storeTips = [
  { id: 'hours', icon: 'time-outline', title: 'Open 8 AM – 11 PM', body: 'Late counter till 1 AM in exam week.' },
  { id: 'where', icon: 'map-outline', title: 'Next to the Library Gate', body: 'Ground floor of the Student Activity Centre.' },
  { id: 'pay', icon: 'card-outline', title: 'Pay with your campus ID', body: 'UPI and cash also accepted at the counter.' },
] as const;

export default function ExploreScreen() {
  const router = useRouter();

  // Same live source as Home: categories come from Supabase, never a local array.
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(supabase !== null);
  const [error, setError] = useState(supabaseConfigError);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let active = true; // ignore replies that arrive after unmount

    const loadCategories = async () => {
      try {
        const { data, error: requestError } = await client
          .from('category')
          .select('id, name, image')
          .order('id', { ascending: true });

        if (!active) return;

        if (requestError) {
          setError(requestError.message);
        } else {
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

  const openCategory = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>EXPLORE</Text>
        <Text style={styles.title}>All campus aisles</Text>
        <Text style={styles.subtitle}>
          {loading || error
            ? "Every aisle stocked for hostel life. Tap one to see what's inside."
            : `${categoryList.length} ${categoryList.length === 1 ? 'aisle' : 'aisles'} stocked for hostel life. Tap one to see what's inside.`}
        </Text>

        {loading ? (
          <View style={styles.statusWrap}>
            <StatusMessage variant="loading" title="Loading aisles…" />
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
              <CategoryCard key={category.id} category={category} onPress={openCategory} />
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>Good to know</Text>
        <View style={styles.tipList}>
          {storeTips.map((tip) => (
            <View key={tip.id} style={styles.tipCard}>
              <View style={styles.tipIcon}>
                <Ionicons name={tip.icon} size={20} color={Colors.primary} />
              </View>
              <View style={styles.tipTextWrap}>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <Text style={styles.tipBody}>{tip.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: Spacing.xl,
    paddingBottom: 48,
  },
  eyebrow: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.primary,
    marginTop: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.extraBold,
    fontSize: 28,
    color: Colors.text,
    letterSpacing: -0.6,
    marginTop: Spacing.xs,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.muted,
    marginTop: Spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.lg,
    marginTop: Spacing.xl,
  },
  statusWrap: {
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 20,
    color: Colors.text,
    marginTop: Spacing.xxl,
    marginBottom: Spacing.md,
  },
  tipList: {
    gap: Spacing.md,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTextWrap: {
    flex: 1,
  },
  tipTitle: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.text,
  },
  tipBody: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.muted,
    marginTop: 2,
  },
});
