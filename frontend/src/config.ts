export const DEFAULT_NETWORK = import.meta.env.VITE_SUI_NETWORK ?? 'testnet'

export const PACKAGE_ID =
  import.meta.env.VITE_MARKETPLACE_PACKAGE_ID ?? '0xYOUR_PACKAGE_ID'

export const MARKETPLACE_OBJECT_ID =
  import.meta.env.VITE_MARKETPLACE_OBJECT_ID ?? '0xMARKETPLACE_OBJECT_ID'

export const COLLECTION_TYPE = `${PACKAGE_ID}::marketplace::Collection`
export const NFT_TYPE = `${PACKAGE_ID}::marketplace::NFT`
export const LISTING_TYPE = `${PACKAGE_ID}::marketplace::Listing`

export const MIST_PER_SUI = 1_000_000_000n

export const FEATURE_FLAGS = {
  enableMint: true,
  enableListing: true,
  enableBuy: true,
}

