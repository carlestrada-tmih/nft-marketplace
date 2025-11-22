import { useState } from 'react'
import type { FormEvent } from 'react'
import { Transaction } from '@mysten/sui/transactions'
import { useMutation } from '@tanstack/react-query'
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit'
import { FEATURE_FLAGS, PACKAGE_ID } from '../config'
import { useInvalidateMarketplace } from '../hooks/useMarketplaceListings'

type MintFormProps = {
  defaultCollectionId?: string
}

export function MintForm({ defaultCollectionId = '' }: MintFormProps) {
  const account = useCurrentAccount()
  const invalidate = useInvalidateMarketplace()
  const [form, setForm] = useState({
    collectionId: defaultCollectionId,
    name: '',
    description: '',
    imageUrl: '',
    royaltyBps: 50,
  })

  const { mutateAsync, isPending, error } = useMintMutation()

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!FEATURE_FLAGS.enableMint || !account) return
    await mutateAsync(form)
    setForm((prev) => ({ ...prev, name: '', description: '', imageUrl: '' }))
    invalidate()
  }

  return (
    <form className="grid gap-3" onSubmit={onSubmit}>
      <div className="field">
        <label>Collection Object ID</label>
        <input
          required
          value={form.collectionId}
          onChange={(e) => setForm({ ...form, collectionId: e.target.value.trim() })}
          placeholder="0x..."
        />
      </div>
      <div className="field">
        <label>Name</label>
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="My NFT"
        />
      </div>
      <div className="field">
        <label>Description</label>
        <textarea
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
        />
      </div>
      <div className="field">
        <label>Image URL</label>
        <input
          value={form.imageUrl}
          onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          placeholder="https://"
        />
      </div>
      <div className="field">
        <label>Royalty (bps)</label>
        <input
          type="number"
          min={0}
          max={1000}
          value={form.royaltyBps}
          onChange={(e) => setForm({ ...form, royaltyBps: Number(e.target.value) })}
        />
      </div>
      <button type="submit" disabled={isPending || !account}>
        {isPending ? 'Minting...' : 'Mint NFT'}
      </button>
      {error && <p className="error">Transaction failed: {String(error)}</p>}
    </form>
  )
}

type MintPayload = {
  collectionId: string
  name: string
  description: string
  imageUrl: string
  royaltyBps: number
}

function useMintMutation() {
  const signAndExecute = useSignAndExecuteTransaction()

  return useMutation({
    mutationFn: async (payload: MintPayload) => {
      const tx = new Transaction()
      tx.moveCall({
        target: `${PACKAGE_ID}::marketplace::mint_nft`,
        arguments: [
          tx.object(payload.collectionId, true),
          tx.pure.string(payload.name),
          tx.pure.string(payload.description),
          tx.pure.string(payload.imageUrl),
          tx.pure.u16(payload.royaltyBps),
        ],
      })
      return signAndExecute.mutateAsync({
        transaction: tx,
        options: { showRawEffects: true },
      })
    },
  })
}

