import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import StatusMessage from '@/components/StatusMessage';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { formatPrice } from '@/lib/format';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

// One FlatList cell: a real product, or a layout-only filler (product = null)
// that keeps an odd last card at half width. Fillers never touch the database.
type GridItem = { key: string; product: Product | null };

// Category ids are positive whole numbers (bigint). Anything else cannot exist,
// so it goes straight to "Category not found" without a request.
const isValidId = (value: string | undefined): value is string => !!value && /^[1-9]\d{0,17}$/.test(value);

export default function CategoryScreen() {
  // Read the dynamic [id] segment from the URL, e.g. /category/3 -> "3"
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [category, setCategory] = useState<Category | null>(null);
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Which route id the state above belongs to. If the id changes, the first
  // render (before the effect resets state) would otherwise show the previous
  // category's products for a frame; comparing against this prevents it.
  const [loadedId, setLoadedId] = useState<string | undefined>(undefined);

  // Runs on mount AND whenever the route id changes (dependency [id]).
  useEffect(() => {
    // Reset everything from the previous category so stale data is never shown.
    setCategory(null);
    setCategoryProducts([]);
    setError('');
    setLoading(true);

    const client = supabase;
    if (!client) {
      setError(supabaseConfigError);
      setLoadedId(id);
      setLoading(false);
      return;
    }
    if (!isValidId(id)) {
      setLoadedId(id);
      setLoading(false); // category stays null -> "Category not found"
      return;
    }

    // Becomes false when id changes or the screen unmounts, so a slow reply
    // for an old id can never overwrite the current category.
    let active = true;

    const loadCategory = async () => {
      try {
        // Two independent requests run at the same time. Both are filtered
        // on the server (eq), not with a local .filter()/.find().
        const [categoryResult, productResult] = await Promise.all([
          client.from('category').select('id, name, image').eq('id', id).maybeSingle(), // 0 or 1 row
          client
            .from('products')
            .select('id, name, image, category_id, quantity, price')
            .eq('category_id', id)
            .order('id', { ascending: true }),
        ]);

        if (!active) return;

        if (categoryResult.error) {
          setError(`Category request failed: ${categoryResult.error.message}`);
        } else if (productResult.error) {
          setError(`Products request failed: ${productResult.error.message}`);
        } else {
          const row = categoryResult.data;
          // null row = valid request, but no such category (not found).
          setCategory(row ? { id: String(row.id), name: String(row.name), image: String(row.image) } : null);
          // Normalize bigint ids to strings and numeric price to a number.
          setCategoryProducts(
            (productResult.data ?? []).map((item) => ({
              id: String(item.id),
              name: String(item.name),
              image: String(item.image),
              category_id: String(item.category_id),
              quantity: String(item.quantity),
              price: Number(item.price),
            })),
          );
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Network request failed.');
      } finally {
        if (active) {
          setLoadedId(id);
          setLoading(false);
        }
      }
    };

    loadCategory();

    return () => {
      active = false;
    };
  }, [id]);

  // Placeholder only — there is no cart, and nothing is written to the database.
  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon 🛒', `${product.name} (${formatPrice(product.price)}) will be addable soon.`);
  };

  const goHome = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // ---------- Loading (also while state still belongs to a previous id) ----------
  if (loading || loadedId !== id) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <Stack.Screen options={{ title: 'Category' }} />
        <StatusMessage variant="loading" title="Loading aisle…" message="Fetching the latest products." />
      </View>
    );
  }

  // ---------- Request / configuration error ----------
  if (error) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <Stack.Screen options={{ title: 'Category' }} />
        <StatusMessage variant="error" title="Couldn't load this aisle" message={error}>
          <Pressable
            onPress={goHome}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondaryButton, pressed && { opacity: 0.85 }]}>
            <Text style={styles.secondaryButtonText}>Go back</Text>
          </Pressable>
        </StatusMessage>
      </View>
    );
  }

  // ---------- Invalid / unknown id: a completely different view ----------
  if (!category) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <View style={styles.notFoundIcon}>
            <Ionicons name="help-circle-outline" size={40} color={Colors.danger} />
          </View>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundBody}>
            We couldn't find an aisle with ID "{id ?? 'unknown'}". It may have moved across
            campus.
          </Text>
          <Pressable
            onPress={goHome}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryButton, pressed && { opacity: 0.85 }]}>
            <Ionicons name="arrow-back" size={18} color={Colors.onPrimary} />
            <Text style={styles.primaryButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // Pad ONLY the UI list: an odd count gets one empty cell so the last real
  // card keeps the same width as the others. The header count below uses
  // categoryProducts.length, so the filler is never counted.
  const gridItems: GridItem[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));
  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-cell', product: null });
  }

  // ---------- Valid category: two-column FlatList ----------
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <Stack.Screen options={{ title: category.name }} />

      <FlatList
        data={gridItems}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          // Both columns are flex: 1, so real cards and the filler share the row equally.
          <View style={styles.cell}>
            {item.product ? <ProductCard product={item.product} onAdd={handleAdd} /> : null}
          </View>
        )}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.hero}>
              <Image source={{ uri: category.image }} style={styles.heroImage} />
              <View style={styles.heroOverlay}>
                <Text style={styles.heroEyebrow}>AISLE #{category.id}</Text>
                <Text style={styles.heroTitle}>{category.name}</Text>
              </View>
            </View>

            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>On the shelf</Text>
              <View style={styles.countPill}>
                <Text style={styles.countText}>
                  {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'}
                </Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="cube-outline" size={30} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Shelves are empty</Text>
            <Text style={styles.emptyBody}>
              {category.name} is a real aisle, but nothing is stocked here yet. New items land
              every Monday. Check back soon!
            </Text>
            <Pressable
              onPress={goHome}
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondaryButton, pressed && { opacity: 0.85 }]}>
              <Text style={styles.secondaryButtonText}>Browse other aisles</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  centered: {
    justifyContent: 'center',
    padding: Spacing.xl,
  },

  // ---------- List ----------
  listContent: {
    padding: Spacing.xl,
    paddingBottom: 40,
    gap: Spacing.md, // vertical space between rows
  },
  row: {
    gap: Spacing.md, // horizontal space between the 2 columns
  },
  cell: {
    flex: 1,
    minWidth: 0, // lets long names wrap instead of widening a column
  },
  header: {
    gap: Spacing.xl,
    marginBottom: Spacing.xs,
  },
  hero: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: Colors.primary,
  },
  heroImage: {
    width: '100%',
    height: 190,
  },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: Spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  heroEyebrow: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.accent,
  },
  heroTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 24,
    color: Colors.onPrimary,
    marginTop: 2,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 20,
    color: Colors.text,
  },
  countPill: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  countText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.primary,
  },

  // ---------- Valid but empty category ----------
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.xxl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  emptyTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 18,
    color: Colors.text,
  },
  emptyBody: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.muted,
    textAlign: 'center',
  },
  secondaryButton: {
    marginTop: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  secondaryButtonText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.primary,
  },

  // ---------- Invalid id ----------
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
    gap: Spacing.md,
  },
  notFoundIcon: {
    width: 80,
    height: 80,
    borderRadius: Radius.pill,
    backgroundColor: Colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 22,
    color: Colors.text,
  },
  notFoundBody: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.muted,
    textAlign: 'center',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    marginTop: Spacing.sm,
  },
  primaryButtonText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.onPrimary,
  },
});
