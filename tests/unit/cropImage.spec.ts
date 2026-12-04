import { describe, expect, test } from 'vitest';

import { clampOffset, getCoverLayout, getCropRect, getOutputSize } from '@/utils/cropImage';

const VIEWPORT = { width: 320, height: 400 };

describe('cropImage — mise en page', () => {
  test('couvre entièrement le cadre sans espace vide', () => {
    const layout = getCoverLayout(1200, 900, VIEWPORT);

    expect(layout.width).toBeGreaterThanOrEqual(VIEWPORT.width);
    expect(layout.height).toBeGreaterThanOrEqual(VIEWPORT.height);
    expect(layout.scale).toBeCloseTo(Math.max(320 / 1200, 400 / 900));
  });

  test('le zoom agrandit image et marges de déplacement', () => {
    const base = getCoverLayout(1200, 900, VIEWPORT);
    const zoome = getCoverLayout(1200, 900, VIEWPORT, 2);

    expect(zoome.width).toBeCloseTo(base.width * 2);
    expect(zoome.height).toBeCloseTo(base.height * 2);
    expect(zoome.maxOffsetX).toBeGreaterThan(base.maxOffsetX);
    expect(zoome.maxOffsetY).toBeGreaterThan(base.maxOffsetY);
  });

  test('borne le déplacement aux limites calculées', () => {
    expect(clampOffset(50, 20)).toBe(20);
    expect(clampOffset(-50, 20)).toBe(-20);
    expect(clampOffset(5, 20)).toBe(5);
  });

  test('déduit une zone source centrée sans déplacement', () => {
    const rect = getCropRect(1200, 900, VIEWPORT, { offsetX: 0, offsetY: 0, zoom: 1 });

    expect(rect.sw).toBeCloseTo(VIEWPORT.width / getCoverLayout(1200, 900, VIEWPORT).scale);
    expect(rect.sh).toBeCloseTo(VIEWPORT.height / getCoverLayout(1200, 900, VIEWPORT).scale);
    expect(rect.sx + rect.sw / 2).toBeCloseTo(1200 / 2);
    expect(rect.sy + rect.sh / 2).toBeCloseTo(900 / 2);
  });

  test('un déplacement vers la droite déplace la zone source vers la gauche', () => {
    const centre = getCropRect(1200, 900, VIEWPORT, { offsetX: 0, offsetY: 0, zoom: 1 });
    const droite = getCropRect(1200, 900, VIEWPORT, { offsetX: 30, offsetY: 0, zoom: 1 });

    expect(droite.sx).toBeLessThan(centre.sx);
  });

  test('ne sort jamais de la zone source', () => {
    const rect = getCropRect(1200, 900, VIEWPORT, { offsetX: 9999, offsetY: 9999, zoom: 1 });

    expect(rect.sx).toBeGreaterThanOrEqual(0);
    expect(rect.sy).toBeGreaterThanOrEqual(0);
    expect(rect.sx + rect.sw).toBeLessThanOrEqual(1200);
    expect(rect.sy + rect.sh).toBeLessThanOrEqual(900);
  });
});

describe('cropImage — export', () => {
  test('limite le plus grand côté à 1600 px', () => {
    expect(getOutputSize(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(getOutputSize(800, 1000)).toEqual({ width: 800, height: 1000 });
  });

  test('garantit au moins un pixel', () => {
    expect(getOutputSize(0, 0)).toEqual({ width: 1, height: 1 });
  });
});
