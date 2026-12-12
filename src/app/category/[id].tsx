import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { categories } from '@/data/categories';
import { Product, products } from '@/data/products';

// ASSIGNMENT 9 CHECKPOINT (temporary limitation):
// This screen still reads the A5 local arrays in src/data/. Their category ids
// match the ids generated in Supabase (1–6 on a fresh seed), so the cards that
// Home/Explore load from Supabase open the right aisle here. Products added only
// in the database (e.g. Black Gel Pen) are not shown until Assignment 10 replaces
// this lookup with live Supabase queries.
export default function CategoryScreen() {
  // Read the dynamic [id] segment from the URL, e.g. /category/3 -> "3"
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // find -> ONE category (or undefined). filter -> ALL products in that category.
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  // Placeholder only — there is no real cart in this project.
  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon 🛒', `${product.name} (₹${product.price}) will be addable soon.`);
  };

  const goHome = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // ---------- Invalid id: a completely different view ----------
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

  // ---------- Valid category: two-column FlatList ----------
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          // maxWidth stops a lone last card from stretching across both columns
          <View style={styles.cell}>
            <ProductCard product={item} onAdd={handleAdd} />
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
    maxWidth: '48%',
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
