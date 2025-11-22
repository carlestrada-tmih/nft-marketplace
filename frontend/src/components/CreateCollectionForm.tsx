import { useState } from 'react'
import type { FormEvent } from 'react'
import { Transaction } from '@mysten/sui/transactions'
import { useMutation } from '@tanstack/react-query'
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit'
import { FEATURE_FLAGS, PACKAGE_ID } from '../config'

type CreateCollectionPayload = {
  name: string
  symbol: string
  uri: string
}

export function CreateCollectionForm() {
  const account = useCurrentAccount()
  const [form, setForm] = useState({
    name: '',
    symbol: '',
    uri: '',
  })
  const [createdCollectionId, setCreatedCollectionId] = useState<string | null>(null)

  const { mutateAsync, isPending, error } = useCreateCollectionMutation()

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!FEATURE_FLAGS.enableMint || !account) return

    try {
      const result = await mutateAsync(form)
      // Extract the created collection object ID from the transaction effects
      // The collection is transferred to the sender, so we need to find it in the created objects
      if (result.digest) {
        // Note: In a real app, you'd parse the transaction effects to get the exact object ID
        // For now, we'll show a message that the user should check their wallet/explorer
        setCreatedCollectionId('Check transaction in explorer')
        setForm({ name: '', symbol: '', uri: '' })
      }
    } catch (err) {
      console.error('Failed to create collection:', err)
    }
  }

  return (
    <form className="grid gap-3" onSubmit={onSubmit}>
      <div className="field">
        <label>Collection Name</label>
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="My NFT Collection"
        />
      </div>
      <div className="field">
        <label>Symbol</label>
        <input
          required
          value={form.symbol}
          onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
          placeholder="MNFT"
          maxLength={10}
        />
      </div>
      <div className="field">
        <label>Collection URI</label>
        <input
          value={form.uri}
          onChange={(e) => setForm({ ...form, uri: e.target.value })}
          placeholder="https://example.com/collection-metadata"
        />
      </div>
      <button type="submit" disabled={isPending || !account}>
        {isPending ? 'Creating...' : 'Create Collection'}
      </button>
      {error && <p className="error">Transaction failed: {String(error)}</p>}
      {createdCollectionId && (
        <p className="success">
          Collection created! Check the transaction in the Sui Explorer to get the Collection Object ID.
          Copy it and paste it into the "Collection Object ID" field when minting NFTs.
        </p>
      )}
    </form>
  )
}

function useCreateCollectionMutation() {
  const signAndExecute = useSignAndExecuteTransaction()

  return useMutation({
    mutationFn: async (payload: CreateCollectionPayload) => {
      const tx = new Transaction()
      tx.moveCall({
        target: `${PACKAGE_ID}::marketplace::create_collection`,
        arguments: [
          tx.pure.string(payload.name),
          tx.pure.string(payload.symbol),
          tx.pure.string(payload.uri),
        ],
      })
      return signAndExecute.mutateAsync({
        transaction: tx,
        options: { showRawEffects: true },
      })
    },
  })
}

