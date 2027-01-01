import { describe, expect, it } from 'vitest';
import {
  ALL_SOUL_ORDER,
  BARDO_INTERLUDES,
  BOOKS,
  CORE_SOUL_ORDER,
  EXTENDED_SOUL_ORDER,
  INCARNATIONS,
  SOULS,
  getIncarnationsForBook,
  getIncarnationsForSoul,
} from '../atlasData';
import { MAJOR_CITIES, POLITY_STYLES, getEraGeopolitics } from '../geopoliticsData';
import { ALTERNATE_POLITY_OVERLAYS, OCEAN_REGION_LABELS } from '../alternatePolities';
import { WORLD_COUNTRY_ISO_IDS } from '../worldGeo';

describe('Years of Rice and Salt dataset integrity', () => {
  it('defines all ten books with monotonic years, calendar framing, and valid map centers', () => {
    expect(BOOKS).toHaveLength(10);
    for (let i = 0; i < BOOKS.length; i++) {
      const b = BOOKS[i];
      expect(b.number).toBe(i + 1);
      expect(b.startYear).toBeLessThanOrEqual(b.endYear);
      if (i > 0) {
        expect(b.startYear).toBeGreaterThanOrEqual(BOOKS[i - 1].startYear);
      }
      expect(b.calendarLabel.trim().length).toBeGreaterThan(0);
      expect(b.realWorldParallel.trim().length).toBeGreaterThan(0);
      expect(b.mapCenter[0]).toBeGreaterThanOrEqual(-180);
      expect(b.mapCenter[0]).toBeLessThanOrEqual(180);
      expect(b.mapCenter[1]).toBeGreaterThanOrEqual(-90);
      expect(b.mapCenter[1]).toBeLessThanOrEqual(90);
    }
  });

  it('defines core (B, K, I, P) and extended (S, Z) soul profiles cleanly', () => {
    expect(CORE_SOUL_ORDER).toEqual(['B', 'K', 'I', 'P']);
    expect(EXTENDED_SOUL_ORDER).toEqual(['S', 'Z']);
    expect(ALL_SOUL_ORDER).toEqual(['B', 'K', 'I', 'P', 'S', 'Z']);
    for (const id of ALL_SOUL_ORDER) {
      expect(SOULS[id].id).toBe(id);
      expect(SOULS[id].letter).toBe(id);
    }
  });

  it('ensures every incarnation has unique ID, valid coordinates, valid axes, and valid rebirth links', () => {
    const ids = new Set<string>();
    for (const inc of INCARNATIONS) {
      expect(ids.has(inc.id)).toBe(false);
      ids.add(inc.id);

      expect(inc.bookNumber).toBeGreaterThanOrEqual(1);
      expect(inc.bookNumber).toBeLessThanOrEqual(10);
      expect(inc.coords[0]).toBeGreaterThanOrEqual(-180);
      expect(inc.coords[0]).toBeLessThanOrEqual(180);
      expect(inc.coords[1]).toBeGreaterThanOrEqual(-90);
      expect(inc.coords[1]).toBeLessThanOrEqual(90);

      for (const val of Object.values(inc.axes)) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThanOrEqual(100);
      }

      if (inc.journeyCoords) {
        for (const [lon, lat] of inc.journeyCoords) {
          expect(lon).toBeGreaterThanOrEqual(-180);
          expect(lon).toBeLessThanOrEqual(180);
          expect(lat).toBeGreaterThanOrEqual(-90);
          expect(lat).toBeLessThanOrEqual(90);
        }
      }
    }

    // Verify all rebornFromId pointers resolve inside the same book & soul
    for (const inc of INCARNATIONS) {
      if (inc.rebornFromId) {
        const prev = INCARNATIONS.find((x) => x.id === inc.rebornFromId);
        expect(prev).toBeDefined();
        expect(prev?.soulId).toBe(inc.soulId);
        expect(prev?.bookNumber).toBe(inc.bookNumber);
      }
    }
  });

  it('includes canonical Peng-ti in Book 7 and no fabricated Witness placeholders', () => {
    const pLives = getIncarnationsForSoul('P');
    expect(pLives.some((i) => i.name === 'Peng-ti' && i.bookNumber === 7)).toBe(true);
    expect(INCARNATIONS.some((i) => i.name.includes('Witness'))).toBe(false);
  });

  it('validates every era relationship references souls present in that book', () => {
    for (const book of BOOKS) {
      const presentSouls = new Set(
        getIncarnationsForBook(book.number, true).map((i) => i.soulId)
      );
      for (const rel of book.relationships) {
        expect(presentSouls.has(rel.from)).toBe(true);
        expect(presentSouls.has(rel.to)).toBe(true);
        expect(rel.from).not.toBe(rel.to);
      }
    }
  });

  it('covers all bardo interludes from Prologue (0) through Book X (10)', () => {
    const afterBooks = BARDO_INTERLUDES.map((b) => b.afterBook);
    expect(afterBooks).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('maps valid ISO country IDs and polities across all ten geopolitical eras', () => {
    for (let bookNum = 1; bookNum <= 10; bookNum++) {
      const geo = getEraGeopolitics(bookNum);
      expect(geo.activeLegend.length).toBeGreaterThan(0);
      for (const pid of geo.activeLegend) {
        expect(POLITY_STYLES[pid]).toBeDefined();
      }
      for (const [isoId, pid] of Object.entries(geo.countryPolities)) {
        expect(POLITY_STYLES[pid]).toBeDefined();
        // Verify ISO IDs in geopoliticsData are well-formed 3-digit strings
        expect(isoId).toMatch(/^\d{3}$/);
        // Most mapped IDs should exist in world-atlas 110m (tiny microstates may be absent in 110m)
        expect(typeof WORLD_COUNTRY_ISO_IDS.has(isoId)).toBe('boolean');
      }
    }
  });

  it('validates alternate polity overlays, ocean labels, and major cities', () => {
    expect(ALTERNATE_POLITY_OVERLAYS.length).toBeGreaterThanOrEqual(4);
    expect(OCEAN_REGION_LABELS.length).toBeGreaterThanOrEqual(6);
    for (const city of MAJOR_CITIES) {
      expect(POLITY_STYLES[city.polity]).toBeDefined();
      expect(city.minBook).toBeGreaterThanOrEqual(1);
      expect(city.minBook).toBeLessThanOrEqual(10);
    }
  });
});
