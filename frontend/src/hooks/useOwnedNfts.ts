import { useQuery } from '@tanstack/react-query'
import { useCurrentAccount, useSuiClient } from '@mysten/dapp-kit'
import { NFT_TYPE } from '../config'

export type OwnedNft = {
  id: string
  name: string
  description: string
  imageUrl: string
}

const parseNft = (object: any): OwnedNft | null => {
  const fields = object.data?.content?.fields
  if (!fields) return null
  return {
    id: fields.id.id,
    name: fields.name,
    description: fields.description,
    imageUrl: fields.image_url,
  }
}

export function useOwnedNfts() {
  const client = useSuiClient()
  const account = useCurrentAccount()

  return useQuery({
    queryKey: ['owned-nfts', account?.address],
    enabled: Boolean(account?.address),
    queryFn: async () => {
      if (!account?.address) return []
      const objects = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: NFT_TYPE },
        options: { showContent: true },
      })
      const nftIds = objects.data.map((obj) => obj.data?.objectId).filter(Boolean) as string[]
      if (!nftIds.length) return []

      const detailed = await client.multiGetObjects({
        ids: nftIds,
        options: { showContent: true },
      })
      return detailed.map(parseNft).filter(Boolean) as OwnedNft[]
    },
  })
}

