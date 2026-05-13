import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useLayoutStore = create(
  persist(
    (set) => ({
      layout: 'grid',          // 'grid' | 'spotlight' | 'sidebar' | 'gallery'
      spotlightId: null,       // socketId of spotlighted participant
      chatOpen: false,
      emojiPickerOpen: false,

      setLayout: (layout) => set({ layout, spotlightId: null }),
      setSpotlight: (socketId) => set({ layout: 'spotlight', spotlightId: socketId }),
      clearSpotlight: () => set({ layout: 'grid', spotlightId: null }),
      toggleChat: () => set((s) => ({ chatOpen: !s.chatOpen })),
      toggleEmojiPicker: () => set((s) => ({ emojiPickerOpen: !s.emojiPickerOpen })),
      closeEmojiPicker: () => set({ emojiPickerOpen: false }),
    }),
    { name: 'webrtc-layout-prefs', partialize: (s) => ({ layout: s.layout }) }
  )
)

export default useLayoutStore
