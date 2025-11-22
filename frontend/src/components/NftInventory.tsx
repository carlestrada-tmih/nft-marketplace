import { useState } from 'react'
import { Transaction } from '@mysten/sui/transactions'
import { useMutation } from '@tanstack/react-query'
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { FEATURE_FLAGS, MARKETPLACE_OBJECT_ID, PACKAGE_ID } from '../config'
import { useOwnedNfts } from '../hooks/useOwnedNfts'
import { useInvalidateMarketplace } from '../hooks/useMarketplaceListings'

export function NftInventory() {
  const { data, isLoading } = useOwnedNfts()
  const invalidate = useInvalidateMarketplace()
  const [prices, setPrices] = useState<Record<string, string>>({})
  const listMutation = useListMutation()

  if (isLoading) return <p>Loading owned NFTs...</p>
  if (!data?.length) return <p>No NFTs minted with this marketplace yet.</p>

  const onList = async (nftId: string) => {
    const price = prices[nftId]
    if (!price) return
    await listMutation.mutateAsync({ nftId, priceInSui: Number(price) })
    invalidate()
  }

  return (
    <div className="grid nft-grid">
      {data.map((nft) => (
        <article key={nft.id} className="nft-card">
          {nft.imageUrl && <img src={nft.imageUrl} alt={nft.name} />}
          <h3>{nft.name}</h3>
          <p className="muted">{nft.description}</p>
          <div className="field">
            <label>Price (SUI)</label>
            <input
              type="number"
              min={0}
              step={0.1}
              value={prices[nft.id] ?? ''}
              onChange={(e) => setPrices((prev) => ({ ...prev, [nft.id]: e.target.value }))}
            />
          </div>
          <button
            disabled={!FEATURE_FLAGS.enableListing || listMutation.isPending}
            onClick={() => onList(nft.id)}
          >
            {listMutation.isPending ? 'Listing...' : 'List for sale'}
          </button>
        </article>
      ))}
    </div>
  )
}

function useListMutation() {
  const signAndExecute = useSignAndExecuteTransaction()

  return useMutation({
    mutationFn: async ({ nftId, priceInSui }: { nftId: string; priceInSui: number }) => {
      const tx = new Transaction()
      const price = BigInt(Math.floor(priceInSui * 1_000_000_000))
      const priceArg = tx.pure.u64(price)
      tx.moveCall({
        target: `${PACKAGE_ID}::marketplace::list_nft`,
        arguments: [tx.object(MARKETPLACE_OBJECT_ID), tx.object(nftId), priceArg],
      })
      return signAndExecute.mutateAsync({ transaction: tx })
    },
  })
}

