import { create } from 'zustand';

type ImageViewerState = {
  /** The picture being looked at full screen, or null. */
  source: string | null;
  open: (source: string) => void;
  close: () => void;
};

/**
 * One full-screen picture at a time, opened from wherever it is tapped — a
 * chat photo today. master-web keeps the same single store for the same job.
 */
export const useImageViewerStore = create<ImageViewerState>((set) => ({
  source: null,
  open: (source) => set({ source }),
  close: () => set({ source: null }),
}));

/** Opens a picture full screen from anywhere, without a hook. */
export const openImageViewer = (source: string) => useImageViewerStore.getState().open(source);
