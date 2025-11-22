import { Transaction } from '@mysten/sui/transactions'
import { useMutation } from '@tanstack/react-query'
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { FEATURE_FLAGS, MARKETPLACE_OBJECT_ID, PACKAGE_ID } from '../config'
import {
  type Listing,
  useMarketplaceListings,
  useInvalidateMarketplace,
} from '../hooks/useMarketplaceListings'

export function ListingBoard() {
  const { data, isLoading } = useMarketplaceListings()
  const account = useCurrentAccount()
  const invalidate = useInvalidateMarketplace()
  const buyMutation = useBuyMutation()
  const cancelMutation = useCancelMutation()

  if (isLoading) return <p>Loading listings...</p>
  if (!data?.length) return <p>No listings yet – list an NFT to get started.</p>

  const onBuy = async (listing: Listing) => {
    await buyMutation.mutateAsync(listing)
    invalidate()
  }

  const onCancel = async (listing: Listing) => {
    await cancelMutation.mutateAsync(listing.id)
    invalidate()
  }

  return (
    <div className="grid listing-grid">
      {data.map((listing) => (
        <article key={listing.id} className="listing-card">
          {listing.nft?.imageUrl && <img src={listing.nft.imageUrl} alt={listing.nft.name} />}
          <div>
            <h3>{listing.nft?.name ?? 'Marketplace NFT'}</h3>
            <p className="muted">{listing.nft?.description}</p>
            <p className="price">{listing.priceDisplay}</p>
          </div>
          <div className="actions">
            <button
              disabled={!FEATURE_FLAGS.enableBuy || buyMutation.isPending}
              onClick={() => onBuy(listing)}
            >
              {buyMutation.isPending ? 'Processing...' : 'Buy'}
            </button>
            {account?.address === listing.seller && (
              <button
                className="ghost"
                disabled={cancelMutation.isPending}
                onClick={() => onCancel(listing)}
              >
                Cancel
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

function useBuyMutation() {
  const signAndExecute = useSignAndExecuteTransaction()

  return useMutation({
    mutationFn: async (listing: Listing) => {
      const tx = new Transaction()
      const payment = tx.splitCoins(tx.gas, [tx.pure.u64(listing.price)])
      tx.moveCall({
        target: `${PACKAGE_ID}::marketplace::buy`,
        arguments: [
          tx.object(MARKETPLACE_OBJECT_ID),
          tx.object(listing.id),
          payment,
        ],
      })
      return signAndExecute.mutateAsync({ transaction: tx })
    },
  })
}

function useCancelMutation() {
  const signAndExecute = useSignAndExecuteTransaction()

  return useMutation({
    mutationFn: async (listingId: string) => {
      const tx = new Transaction()
      tx.moveCall({
        target: `${PACKAGE_ID}::marketplace::cancel_listing`,
        arguments: [tx.object(MARKETPLACE_OBJECT_ID), tx.object(listingId)],
      })
      return signAndExecute.mutateAsync({ transaction: tx })
    },
  })
}

