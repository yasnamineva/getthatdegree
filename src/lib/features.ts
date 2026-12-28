type Features = {
  /** The assistant button on every page and the career coach. Needs ANTHROPIC_API_KEY; update /privacy before switching it on. */
  aiChat: boolean;
};

/** Features that are built but switched off. */
export const features: Features = {
  aiChat: false,
};
