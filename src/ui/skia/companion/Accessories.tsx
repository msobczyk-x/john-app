import { Circle, Group, Path, RoundedRect, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import type { Accessory } from '@/domain/gamification/companion';

type Geometry = { size: number; cx: number; groundY: number; bodyW: number; bodyH: number };

/** Level rewards worn by the companion; drawn inside the body group so they breathe with it. */
export function Accessories({ items, ...g }: Geometry & { items: Accessory[] }) {
  const has = (a: Accessory) => items.includes(a);
  return (
    <Group>
      {has('scarf') ? <Scarf {...g} /> : null}
      {has('sprout') ? <Sprout {...g} /> : null}
      {has('flower') ? <Flower {...g} /> : null}
      {has('crown') ? <Crown {...g} /> : null}
    </Group>
  );
}

function Sprout({ size, cx, groundY, bodyW, bodyH }: Geometry) {
  const top = groundY - bodyH;
  const x = cx - bodyW * 0.14;
  const paths = useMemo(() => {
    const stem = Skia.PathBuilder.Make()
      .moveTo(x, top + bodyH * 0.03)
      .quadTo(x - size * 0.01, top - size * 0.04, x + size * 0.01, top - size * 0.075)
      .detach();
    const leaf = (dir: 1 | -1) =>
      Skia.PathBuilder.Make()
        .moveTo(x + size * 0.01, top - size * 0.07)
        .quadTo(x + dir * size * 0.06, top - size * 0.12, x + dir * size * 0.075, top - size * 0.06)
        .quadTo(x + dir * size * 0.03, top - size * 0.05, x + size * 0.01, top - size * 0.07)
        .close()
        .detach();
    return { stem, left: leaf(-1), right: leaf(1) };
  }, [size, x, top, bodyH]);
  return (
    <Group>
      <Path
        path={paths.stem}
        style="stroke"
        strokeWidth={size * 0.012}
        strokeCap="round"
        color="#2E9C63"
      />
      <Path path={paths.left} color="#3DBB76" />
      <Path path={paths.right} color="#4FD08A" />
    </Group>
  );
}

function Scarf({ size, cx, groundY, bodyW, bodyH }: Geometry) {
  // Between the mouth (~0.42 bodyH up) and the belly top (~0.28).
  const y = groundY - bodyH * 0.34;
  return (
    <Group>
      <RoundedRect
        x={cx - bodyW * 0.47}
        y={y}
        width={bodyW * 0.94}
        height={size * 0.05}
        r={size * 0.025}
        color="#FF5C7A"
      />
      <RoundedRect
        x={cx + bodyW * 0.18}
        y={y + size * 0.03}
        width={size * 0.045}
        height={size * 0.1}
        r={size * 0.02}
        color="#E94467"
      />
    </Group>
  );
}

function Flower({ size, cx, groundY, bodyW, bodyH }: Geometry) {
  const fx = cx + bodyW * 0.3;
  const fy = groundY - bodyH * 0.82;
  const r = size * 0.02;
  return (
    <Group>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <Circle
            key={i}
            cx={fx + Math.cos(a) * r * 1.3}
            cy={fy + Math.sin(a) * r * 1.3}
            r={r}
            color="#FFFFFF"
          />
        );
      })}
      <Circle cx={fx} cy={fy} r={r * 0.9} color="#FFC83D" />
    </Group>
  );
}

function Crown({ size, cx, groundY, bodyH }: Geometry) {
  const top = groundY - bodyH;
  const w = size * 0.16;
  const h = size * 0.07;
  const path = useMemo(
    () =>
      Skia.PathBuilder.Make()
        .moveTo(cx - w / 2, top + h * 0.25)
        .lineTo(cx - w / 2, top - h * 0.6)
        .lineTo(cx - w / 4, top - h * 0.1)
        .lineTo(cx, top - h)
        .lineTo(cx + w / 4, top - h * 0.1)
        .lineTo(cx + w / 2, top - h * 0.6)
        .lineTo(cx + w / 2, top + h * 0.25)
        .close()
        .detach(),
    [cx, top, w, h],
  );
  return <Path path={path} color="#FFC83D" />;
}
