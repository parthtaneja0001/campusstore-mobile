import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import ProductCard from '@/components/ProductCard';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { categories } from '@/data/categories';
import { Product, products } from '@/data/products';

export default function CategoryScreen() {
  // Read the dynamic [id] segment from the URL, e.g. /category/3 -> "3"
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // find returns the single matching category, or undefined if none matches.
  const category = categories.find((item) => item.id === id);

  // filter returns every product that belongs to this category.
  const categoryProducts = products.filter((product) => product.categoryId === id);

  // Placeholder only — there is no real cart in this project.
  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon 🛒', `${product.name} (₹${product.price}) will be addable soon.`);
  };

  return (
    <View style={styles.screen}>
      {/* Header title falls back to 'Category' when the id is unknown */}
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <Image source={{ uri: category.image }} style={styles.heroImage} />
            <View style={styles.heroOverlay}>
              <Text style={styles.heroEyebrow}>AISLE #{category.id}</Text>
              <Text style={styles.heroTitle}>{category.name}</Text>
            </View>
          </View>

          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>On the shelf</Text>
            <Text style={styles.listCount}>
              {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'}
            </Text>
          </View>

          {categoryProducts.length > 0 ? (
            <View style={styles.productGrid}>
              {categoryProducts.map((product) => (
                <View key={product.id} style={styles.productCell}>
                  <ProductCard product={product} onAdd={handleAdd} />
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.placeholderCard}>
              <Ionicons name="cube-outline" size={28} color={Colors.primary} />
              <Text style={styles.placeholderTitle}>Shelves are empty</Text>
              <Text style={styles.placeholderBody}>
                Nothing in {category.name} yet. Check back soon!
              </Text>
            </View>
          )}
        </ScrollView>
      ) : (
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
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.85 }]}>
            <Ionicons name="arrow-back" size={18} color={Colors.onPrimary} />
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: Spacing.xl,
    paddingBottom: 40,
    gap: Spacing.xl,
  },
  hero: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: Colors.primary,
  },
  heroImage: {
    width: '100%',
    height: 200,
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
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: -Spacing.sm,
  },
  listTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 20,
    color: Colors.text,
  },
  listCount: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.muted,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.md,
  },
  productCell: {
    width: '48%',
  },
  placeholderCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  placeholderTitle: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.text,
  },
  placeholderBody: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.muted,
    textAlign: 'center',
  },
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    marginTop: Spacing.sm,
  },
  backButtonText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.onPrimary,
  },
});
