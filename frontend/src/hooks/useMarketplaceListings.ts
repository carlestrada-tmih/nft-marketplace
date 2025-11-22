import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSuiClient } from '@mysten/dapp-kit'
import type { SuiMoveObject, SuiObjectResponse } from '@mysten/sui/client'
import { LISTING_TYPE, MARKETPLACE_OBJECT_ID, MIST_PER_SUI } from '../config'

export type Listing = {
  id: string
  price: bigint
  priceDisplay: string
  seller: string
  active: boolean
  nft?: {
    id: string
    name: string
    description: string
    imageUrl: string
    royaltyBps: number
  }
}

const formatPrice = (price: bigint) =>
  `${Number(price) / Number(MIST_PER_SUI)} SUI`

const parseListing = (content: SuiMoveObject): Listing | null => {
  const fields = content.fields as any
  if (!fields) return null
  const price = BigInt(fields.price)
  
  // The NFT has a nested structure with type and fields
  const nftData = fields.nft?.fields
  
  let nft = undefined
  if (nftData) {
    nft = {
      id: nftData.id?.id || nftData.id,
      name: nftData.name || '',
      description: nftData.description || '',
      imageUrl: nftData.image_url || '',
      royaltyBps: Number(nftData.royalty_bps) || 0,
    }
  }

  return {
    id: fields.id.id,
    price,
    priceDisplay: formatPrice(price),
    seller: fields.seller,
    active: fields.active,
    nft,
  }
}

export const MARKETPLACE_QUERY_KEY = ['marketplace', 'listings']

export function useMarketplaceListings() {
  const client = useSuiClient()
  return useQuery({
    queryKey: MARKETPLACE_QUERY_KEY,
    enabled: MARKETPLACE_OBJECT_ID !== '0xMARKETPLACE_OBJECT_ID',
    queryFn: async () => {
      if (MARKETPLACE_OBJECT_ID === '0xMARKETPLACE_OBJECT_ID') {
        return []
      }
      const marketplace: SuiObjectResponse = await client.getObject({
        id: MARKETPLACE_OBJECT_ID,
        options: { showContent: true },
      })

      const marketplaceContent = marketplace.data?.content
      if (!isMoveObjectContent(marketplaceContent)) {
        return []
      }

      const listingIds: string[] = marketplaceContent.fields?.listings ?? []

      if (!listingIds.length) return []

      const listings = await client.multiGetObjects({
        ids: listingIds,
        options: { 
          showContent: true,
          showBcs: false,
        },
      })

      return listings
        .map((resp) => resp.data?.content)
        .filter(isMoveObjectContent)
        .filter((content) => content.type === LISTING_TYPE)
        .map((content) => parseListing(content))
        .filter(Boolean) as Listing[]
    },
  })
}

export function useInvalidateMarketplace() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: MARKETPLACE_QUERY_KEY })
}

function isMoveObjectContent(
  content: SuiObjectResponse['data']['content'],
): content is SuiMoveObject {
  return Boolean(content && 'dataType' in content && content.dataType === 'moveObject')
}

