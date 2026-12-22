import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { album, type AlbumPhoto, photoScene } from '@/domain/life/album';
import { rankById } from '@/domain/life/career';
import { VISITORS } from '@/domain/life/room';
import { formatStoryDay, goalMilestoneCopy, masteryCopy, roomLabel } from '@/features/life/copy';
import { useLife } from '@/features/life/useLife';
import { AppText, Card, Icon } from '@/ui/components';
import { icons } from '@/ui/icons';
import { ROOM_H, ROOM_W, type RoomSlot } from '@/ui/pixel/room';
import { RoomScene } from '@/ui/pixel/RoomScene';
import { radius, space, useTheme } from '@/ui/theme';

const COLUMNS = 2;
/** A daytime photo, whatever the hour now. */
const PHOTO_HOUR = 12;

function caption(photo: AlbumPhoto): string {
  switch (photo.kind) {
    case 'visitor':
      return `${VISITORS.find((v) => v.id === photo.visitor)?.name ?? ''} came by`;
    case 'promotion':
      return `Promoted to ${rankById(photo.rank).title}`;
    case 'mastery':
      return masteryCopy(photo.hobby, photo.level);
    case 'goal':
      return goalMilestoneCopy(photo.goal, photo.milestone);
  }
}

/** A photo for each goal milestone, visitor, promotion and hobby level John has reached. Opened from Progress. */
export default function Album() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const life = useLife();
  const photos = album(
    life.story,
    life.goals.map((g) => g.goal),
  );
  const taken = photos.filter((p) => p.day).length;
  const cell = (width - space.md * 2 - space.sm * (COLUMNS - 1)) / COLUMNS;

  return (
    <FlatList
      data={photos}
      keyExtractor={(p) => p.id}
      numColumns={COLUMNS}
      columnWrapperStyle={styles.row}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + space.xl }]}
      ListHeaderComponent={
        <AppText variant="body" tone="secondary">
          {taken} of {photos.length} photos. Each one is a day worth keeping.
        </AppText>
      }
      renderItem={({ item }) => <Photo photo={item} width={cell} furniture={life.furniture} />}
    />
  );
}

function Photo({
  photo,
  width,
  furniture,
}: {
  photo: AlbumPhoto;
  width: number;
  furniture: Partial<Record<RoomSlot, string>>;
}) {
  const { colors } = useTheme();
  const text = caption(photo);
  const inner = width - space.sm * 2;
  const frameHeight = Math.floor(inner / ROOM_W) * ROOM_H;

  if (!photo.day) {
    return (
      <Card style={[styles.photo, { width }]}>
        <View
          style={[styles.locked, { height: frameHeight, backgroundColor: colors.raised }]}
          accessible
          accessibilityLabel={`${text}. Not yet`}
        >
          <Icon name={icons.lock} color={colors.inkMuted} />
        </View>
        <AppText variant="caption" tone="muted" numberOfLines={2}>
          {text}
        </AppText>
      </Card>
    );
  }

  const scene = photoScene({ ...photo, day: photo.day });
  return (
    <Card style={[styles.photo, { width }]}>
      <View style={styles.frame}>
        <RoomScene
          activity={scene.activity}
          furniture={furniture}
          hour={PHOTO_HOUR}
          width={inner}
          life={scene.life}
          accessibilityLabel={`${text}, ${formatStoryDay(photo.day)}. ${roomLabel(
            scene.activity,
            scene.life.visitors,
            scene.life.tree,
            scene.life.touches,
          )}`}
        />
      </View>
      <AppText variant="label" numberOfLines={2}>
        {text}
      </AppText>
      <AppText variant="caption" tone="secondary">
        {formatStoryDay(photo.day)}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  list: { padding: space.md, gap: space.sm },
  row: { gap: space.sm },
  photo: { padding: space.sm, gap: 4 },
  frame: { borderRadius: radius.sm, overflow: 'hidden', alignItems: 'center' },
  locked: { borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
});
