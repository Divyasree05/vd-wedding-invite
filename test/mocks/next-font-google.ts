// next/font/google needs the Next.js SWC transform, which doesn't run under
// Vitest — vitest.config.ts aliases it here. Add a name if lib/fonts.ts
// starts using another Google font.
function mockGoogleFont() {
  return {
    className: "mock-font",
    variable: "--font-mock",
    style: { fontFamily: "mock" },
  };
}

export const Playfair_Display = mockGoogleFont;
export const Cormorant_Garamond = mockGoogleFont;
export const Cinzel = mockGoogleFont;
export const Gurajada = mockGoogleFont;
