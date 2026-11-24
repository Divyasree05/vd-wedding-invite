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

export const Fraunces = mockGoogleFont;
export const Instrument_Sans = mockGoogleFont;
export const Gurajada = mockGoogleFont;
