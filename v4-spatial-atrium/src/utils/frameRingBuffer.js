// ============================================================================
// SLIDING IMAGEBITMAP RING BUFFER (V7 ZERO-VRAM-BOMB ENGINE)
// - Fetches compressed WebP frames progressively (current + look-ahead segment).
// - Keeps at most MAX_DECODED_BITMAPS (~28 frames) decoded in GPU/RAM around the
//   current playhead, calling bitmap.close() deterministically on evicted frames.
// ============================================================================

const MAX_DECODED_BITMAPS = 28;
const WINDOW_BACK = 10;
const WINDOW_AHEAD = 16;

export class JourneyFrameEngine {
  constructor({ transitions = [], stations = [], cdnBase = '' }) {
    this.transitions = transitions;
    this.stations = stations;
    this.cdnBase = cdnBase ? cdnBase.replace(/\/$/, '') : '';

    this.stationBitmaps = new Map(); // scId -> ImageBitmap | HTMLImageElement
    this.stationLoading = new Set();
    this.depthBitmaps = new Map(); // scId -> ImageBitmap | HTMLImageElement (2.5D depth map)
    this.depthLoading = new Set();

    this.blobCache = new Map(); // key "trId:frameIdx" -> Blob
    this.blobFetching = new Set();
    this.bitmapRing = new Map(); // key "trId:frameIdx" -> { bitmap, dist }
    this.bitmapDecoding = new Set();

    this.prefetchedTransitions = new Set();
    this.frameGeneration = 0;
    this.disposed = false;
    this.onFrameReady = null;
  }

  markFrameReady() {
    this.frameGeneration += 1;
    this.onFrameReady?.();
  }

  resolveUrl(relPath) {
    if (!relPath) return '';
    if (/^https?:\/\//i.test(relPath)) return relPath;
    return `${this.cdnBase}${relPath}`;
  }

  async decodeBlobToBitmap(blob) {
    if (typeof window !== 'undefined' && typeof window.createImageBitmap === 'function') {
      return window.createImageBitmap(blob, {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'default',
      });
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new window.Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  ensureStationLoaded(scId) {
    if (this.disposed || !scId) return;
    const st = this.stations.find((s) => s.id === scId);
    if (!st) return;

    if (!this.stationBitmaps.has(scId) && !this.stationLoading.has(scId)) {
      this.stationLoading.add(scId);
      window
        .fetch(this.resolveUrl(st.image))
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.blob();
        })
        .then((blob) => this.decodeBlobToBitmap(blob))
        .then((bmp) => {
          if (this.disposed) {
            bmp.close?.();
            return;
          }
          this.stationBitmaps.set(scId, bmp);
          this.markFrameReady();
        })
        .catch(() => {
          // Ignore transient network miss in local preview
        })
        .finally(() => {
          this.stationLoading.delete(scId);
        });
    }

    if (st.depth && !this.depthBitmaps.has(scId) && !this.depthLoading.has(scId)) {
      this.depthLoading.add(scId);
      window
        .fetch(this.resolveUrl(st.depth))
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.blob();
        })
        .then((blob) => this.decodeBlobToBitmap(blob))
        .then((bmp) => {
          if (this.disposed) {
            bmp.close?.();
            return;
          }
          this.depthBitmaps.set(scId, bmp);
          this.markFrameReady();
        })
        .catch(() => {
          // Ignore optional depth map miss
        })
        .finally(() => {
          this.depthLoading.delete(scId);
        });
    }
  }

  getStationBitmap(scId) {
    this.ensureStationLoaded(scId);
    return this.stationBitmaps.get(scId) || null;
  }

  getStationDepthBitmap(scId) {
    this.ensureStationLoaded(scId);
    return this.depthBitmaps.get(scId) || null;
  }

  frameKey(trId, idx1Based) {
    return `${trId}:${idx1Based}`;
  }

  frameUrl(tr, idx1Based) {
    const padded = String(idx1Based).padStart(4, '0');
    return this.resolveUrl(`${tr.dir}/${padded}.webp`);
  }

  fetchFrameBlob(tr, idx1Based, decodeImmediately = false) {
    if (this.disposed) return;
    const key = this.frameKey(tr.id, idx1Based);
    if (this.blobCache.has(key)) {
      if (decodeImmediately) this.ensureBitmapDecoded(tr, idx1Based);
      return;
    }
    if (this.blobFetching.has(key)) return;

    this.blobFetching.add(key);
    window
      .fetch(this.frameUrl(tr, idx1Based))
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.blob();
      })
      .then((blob) => {
        if (this.disposed) return;
        this.blobCache.set(key, blob);
        if (decodeImmediately) {
          this.ensureBitmapDecoded(tr, idx1Based);
        }
      })
      .catch(() => {
        // Ignore missing frame gracefully
      })
      .finally(() => {
        this.blobFetching.delete(key);
      });
  }

  ensureBitmapDecoded(tr, idx1Based) {
    if (this.disposed) return;
    const key = this.frameKey(tr.id, idx1Based);
    if (this.bitmapRing.has(key) || this.bitmapDecoding.has(key)) return;

    const blob = this.blobCache.get(key);
    if (!blob) {
      this.fetchFrameBlob(tr, idx1Based, true);
      return;
    }

    this.bitmapDecoding.add(key);
    this.decodeBlobToBitmap(blob)
      .then((bmp) => {
        if (this.disposed) {
          bmp.close?.();
          return;
        }
        this.bitmapRing.set(key, bmp);
        this.markFrameReady();
      })
      .catch(() => {
        // Ignore decode miss
      })
      .finally(() => {
        this.bitmapDecoding.delete(key);
      });
  }

  prefetchTransitionBlobs(trId) {
    if (this.disposed || !trId || this.prefetchedTransitions.has(trId)) return;
    const tr = this.transitions.find((t) => t.id === trId);
    if (!tr) return;
    this.prefetchedTransitions.add(trId);

    // Staggered fetch: key stride frames first (every 4th frame) for instant coarse scrub, then fill all
    const order = [];
    for (let i = 1; i <= tr.count; i += 4) order.push(i);
    for (let i = 1; i <= tr.count; i += 1) {
      if ((i - 1) % 4 !== 0) order.push(i);
    }

    let cursor = 0;
    const pump = () => {
      if (this.disposed || cursor >= order.length) return;
      const batchEnd = Math.min(order.length, cursor + 6);
      for (; cursor < batchEnd; cursor += 1) {
        this.fetchFrameBlob(tr, order[cursor], false);
      }
      setTimeout(pump, 28);
    };
    pump();
  }

  updateWindow(segIdx, frameFloat1Based) {
    if (this.disposed) return null;
    const tr = this.transitions[segIdx];
    if (!tr) return null;

    // Ensure adjacent stations + look-ahead transition are warmed
    this.ensureStationLoaded(tr.from);
    this.ensureStationLoaded(tr.to);
    this.prefetchTransitionBlobs(tr.id);
    if (this.transitions[segIdx + 1]) {
      this.ensureStationLoaded(this.transitions[segIdx + 1].to);
      this.prefetchTransitionBlobs(this.transitions[segIdx + 1].id);
    }

    const center = Math.min(tr.count, Math.max(1, Math.round(frameFloat1Based)));
    const start = Math.max(1, center - WINDOW_BACK);
    const end = Math.min(tr.count, center + WINDOW_AHEAD);

    const activeKeys = new Set();
    // Decode closest frames to playhead first
    const sortedIndices = [];
    for (let i = start; i <= end; i += 1) sortedIndices.push(i);
    sortedIndices.sort((a, b) => Math.abs(a - center) - Math.abs(b - center));

    for (const idx of sortedIndices) {
      const k = this.frameKey(tr.id, idx);
      activeKeys.add(k);
      this.ensureBitmapDecoded(tr, idx);
    }

    // Evict decoded ImageBitmaps outside the sliding window to cap GPU VRAM strictly
    if (this.bitmapRing.size > MAX_DECODED_BITMAPS) {
      for (const [k, bmp] of this.bitmapRing.entries()) {
        if (!activeKeys.has(k)) {
          bmp.close?.();
          this.bitmapRing.delete(k);
          if (this.bitmapRing.size <= MAX_DECODED_BITMAPS) break;
        }
      }
    }

    // Return exact frame if ready, or nearest already-decoded neighbor for 0-blank scrub
    const exact = this.bitmapRing.get(this.frameKey(tr.id, center));
    if (exact) return exact;

    for (let delta = 1; delta <= 12; delta += 1) {
      const lo = center - delta;
      if (lo >= 1) {
        const bLo = this.bitmapRing.get(this.frameKey(tr.id, lo));
        if (bLo) return bLo;
      }
      const hi = center + delta;
      if (hi <= tr.count) {
        const bHi = this.bitmapRing.get(this.frameKey(tr.id, hi));
        if (bHi) return bHi;
      }
    }
    return null;
  }

  dispose() {
    this.disposed = true;
    for (const bmp of this.bitmapRing.values()) {
      bmp.close?.();
    }
    this.bitmapRing.clear();
    for (const bmp of this.stationBitmaps.values()) {
      bmp.close?.();
    }
    this.stationBitmaps.clear();
    for (const bmp of this.depthBitmaps.values()) {
      bmp.close?.();
    }
    this.depthBitmaps.clear();
    this.blobCache.clear();
  }
}
