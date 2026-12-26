import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { SavedItem } from '@catchup/contracts';
import { radius, spacing, useTheme } from '../theme';
import { Chip, TapedCard } from './ui';

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function ItemCard({
  item,
  onPress,
  right,
}: {
  item: SavedItem;
  onPress: () => void;
  right?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const host = hostOf(item.originalUrl);
  const title = item.title?.trim() || host;
  const source = item.source ?? host;
  const tilt = item.id.charCodeAt(item.id.length - 1) % 2 === 0 ? 1 : -1;

  return (
    <TapedCard tilt={tilt}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${title}. Saved ${dateFormatter.format(new Date(item.savedAt))}.`}
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: pressed ? colors.surfaceMuted : 'transparent' },
        ]}
      >
        <View
          style={[styles.thumb, { backgroundColor: colors.accentTint, borderColor: colors.border }]}
        >
          {item.imageUrl && !imageFailed ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.thumbImage}
              onError={() => setImageFailed(true)}
              accessibilityIgnoresInvertColors
            />
          ) : (
            <Text style={{ color: colors.accent, fontWeight: '700', fontStyle: 'italic', fontSize: 14 }}>
              {source.slice(0, 2).toUpperCase()}
            </Text>
          )}
        </View>

        <View style={styles.main}>
          <Text numberOfLines={2} style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
          <Text numberOfLines={1} style={[styles.host, { color: colors.textMuted }]}>
            {host}
          </Text>
          <View style={styles.meta}>
            <Chip label={source} />
            <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600' }}>
              {dateFormatter.format(new Date(item.savedAt))}
            </Text>
          </View>
        </View>

        {right ? <View>{right}</View> : null}
      </Pressable>
    </TapedCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
    marginHorizontal: -spacing.sm,
    marginVertical: -spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  main: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  host: {
    fontSize: 13,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 4,
  },
});
