import { ConnectButton, useCurrentAccount } from '@mysten/dapp-kit'
import { MintForm } from './components/MintForm'
import { CreateCollectionForm } from './components/CreateCollectionForm'
import { ListingBoard } from './components/ListingBoard'
import { NftInventory } from './components/NftInventory'
import { SectionCard } from './components/SectionCard'
import './App.css'

function App() {
  const account = useCurrentAccount()

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="brand">
          <span className="logo-dot" />
          <div>
            <p className="eyebrow">Sui NFT</p>
            <h1>Marketplace Studio</h1>
          </div>
        </div>
        <ConnectButton className="connect-btn" />
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">Powered by Move smart contracts</p>
          <h2>Mint, list and trade curated drops in seconds.</h2>
          <p className="muted">
            Connect with SlushWallet or any Wallet Standard compatible Sui wallet to start
            publishing collections, managing listings, and buying NFTs from the shared orderbook.
          </p>
          <div className="hero-actions">
            <a
              href="https://slushwallet.com/"
              className="pill"
              target="_blank"
              rel="noreferrer"
            >
              Download SlushWallet
            </a>
            <span className="status">
              {account ? (
                <>
                  <span className="dot online" />
                  Signed in as {account.address.slice(0, 6)}…
                </>
              ) : (
                <>
                  <span className="dot offline" />
                  Connect wallet to start trading
                </>
              )}
            </span>
          </div>
        </div>
        <div className="hero-highlight">
          <div>
            <p className="muted">Live listings</p>
            <h3>Explore the board</h3>
            <p>Browse every on-chain listing right from your dashboard.</p>
          </div>
        </div>
      </section>

      <main className="content-grid">
        <SectionCard
          title="Marketplace listings"
          subtitle="Buy, cancel or monitor the live order book."
        >
          <ListingBoard />
        </SectionCard>

        <SectionCard
          title="Create Collection"
          subtitle="Create a new NFT collection first. You'll need the Collection Object ID to mint NFTs."
        >
          <CreateCollectionForm />
        </SectionCard>

        <SectionCard
          title="Mint new NFTs"
          subtitle="Onboard assets into the marketplace collection. You need a Collection Object ID from above."
        >
          <MintForm />
        </SectionCard>

        <SectionCard
          title="Your inventory"
          subtitle="List assets directly after minting or import existing NFTs."
        >
          <NftInventory />
        </SectionCard>
      </main>
    </div>
  )
}

export default App
