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

export const Gilda_Display = mockGoogleFont;
export const Crimson_Pro = mockGoogleFont;
export const Pinyon_Script = mockGoogleFont;
export const Carattere = mockGoogleFont;
export const Noto_Serif_Telugu = mockGoogleFont;
export const Inter = mockGoogleFont;
export const Cinzel = mockGoogleFont;
export const Kalnia = mockGoogleFont;
