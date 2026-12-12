import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import type { Category } from '@/types/category';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  // If the remote image fails (e.g. no network) we show an icon instead.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Pressable
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Open ${category.name}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      {imageFailed ? (
        <View style={[styles.image, styles.fallback]}>
          <Ionicons name="storefront-outline" size={32} color={Colors.muted} />
        </View>
      ) : (
        <Image
          source={{ uri: category.image }}
          style={styles.image}
          accessibilityLabel={category.name}
          onError={() => setImageFailed(true)}
        />
      )}

      <View style={styles.footer}>
        <Text style={styles.name} numberOfLines={1}>
          {category.name}
        </Text>
        <View style={styles.arrow}>
          <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  image: {
    width: '100%',
    aspectRatio: 1.15,
    borderRadius: Radius.md,
    backgroundColor: Colors.paper,
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.xs,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  name: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.text,
  },
  arrow: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
