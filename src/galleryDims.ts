/**
 * Real pixel dimensions of everything in assets/gallery, generated from the
 * files themselves.
 *
 * Two jobs. The browser gets width and height up front so it reserves the
 * right box before the image arrives and the page does not jump. And the
 * bento reads the aspect from here rather than from a hand-typed field --
 * that field was wrong for five of nine pieces, because a value you have to
 * keep in sync with a file is a value that drifts.
 *
 * Regenerate after adding pictures: the aspect comes from the file, so the
 * only thing you write by hand is the title and the note.
 */
export const DIMS: Record<string, [number, number]> = {
  "billboard.jpeg": [1125, 1500],
  "bospic1.jpeg": [1125, 1500],
  "bospic2.jpeg": [1125, 1500],
  "dc_pic.jpeg": [1125, 1500],
  "deerpic.jpeg": [1125, 1500],
  "friends.jpeg": [1500, 1125],
  "horse_riding.jpeg": [1500, 1500],
  "lake.jpeg": [1125, 1500],
  "lightchurch.jpeg": [1125, 1500],
  "portgal1.jpeg": [1125, 1500],
  "r1_eboard.jpeg": [1500, 1125],
};

export type Orientation = "portrait" | "landscape" | "square";

export function orientationOf(file: string): Orientation {
  const d = DIMS[file];
  if (!d) return "landscape";
  const r = d[0] / d[1];
  if (r > 1.11) return "landscape";
  if (r < 0.9) return "portrait";
  return "square";
}
