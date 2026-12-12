import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  // Fallback icon if the remote image cannot load.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        {imageFailed ? (
          <Ionicons name="image-outline" size={32} color={Colors.muted} />
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            accessibilityLabel={product.name}
            onError={() => setImageFailed(true)}
          />
        )}
        <View style={styles.quantityChip}>
          <Text style={styles.quantityText}>{product.quantity}</Text>
        </View>
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <Pressable
          onPress={() => onAdd(product)}
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.name}`}
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}>
          <Ionicons name="add" size={14} color={Colors.primary} />
          <Text style={styles.addText}>ADD</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: Radius.md,
    backgroundColor: Colors.paper,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  quantityChip: {
    position: 'absolute',
    left: Spacing.sm,
    bottom: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  quantityText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.text,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    lineHeight: 19,
    color: Colors.text,
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.xs,
    minHeight: 38, // keeps cards the same height for 1- and 2-line names
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    paddingBottom: Spacing.xs,
  },
  price: {
    fontFamily: Fonts.extraBold,
    fontSize: 16,
    color: Colors.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  addButtonPressed: {
    backgroundColor: Colors.primarySoft,
  },
  addText: {
    fontFamily: Fonts.extraBold,
    fontSize: 12,
    letterSpacing: 0.5,
    color: Colors.primary,
  },
});
