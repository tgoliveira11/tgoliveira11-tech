import Image from "next/image";

const features = [
  {
    title: "How close is a loan to liquidation?",
    text: "Track health factors, loan-to-value ratios and liquidation buffers across Aave V3, Spark Lend, Compound V3, Morpho Blue and Kamino Borrow. Compare risk history and simulate changes before deciding what to do.",
  },
  {
    title: "How did a liquidity position perform?",
    text: "Review USD performance over time for Uniswap V2, V3 and V4 on Ethereum and Base. On Solana, see estimated profit and loss for Kamino Liquidity and Raydium concentrated liquidity positions.",
  },
  {
    title: "What changed while I was away?",
    text: "Scheduled checks prioritize positions that need attention. Notifications carry no alert details. Unlock the encrypted vault to retrieve and read the alerts.",
  },
];

export const liqSenseProduct = {
  id: "liqsense",
  kind: "Product",
  skill: "Fintech",
  maturity: "Live product",
  featured: true,
  search: [
    "LiqSense DeFi lending risk blockchain EVM LP Analyzer privacy encrypted alerts Web Push",
    ...features.map(({ title, text }) => title + " " + text),
  ].join(" "),
};

export function LiqSenseProduct() {
  return (
    <article id="liqsense" aria-labelledby="liqsense-title" className="scroll-mt-24">
      <div className="grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-10 lg:p-2">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/portfolio/liqsense.svg" alt="" width={48} height={48} unoptimized />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">Independent product · DeFi</p>
              <h3 id="liqsense-title" className="text-2xl font-semibold">LiqSense</h3>
            </div>
          </div>
          <p className="mt-5 text-lg font-semibold leading-snug">See which loans need attention and how your liquidity positions are performing.</p>
          <p className="mt-3">I built LiqSense to bring lending risk and liquidity pool performance across EVM networks and Solana into one read-only dashboard.</p>
          <p className="mt-3 text-sm text-[var(--muted)]">Users retain custody. LiqSense cannot sign transactions, move funds or repay loans.</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4">
            <a className="editorial-button editorial-button-primary" href="https://www.liqsense.com/" target="_blank" rel="noopener noreferrer">
              Explore LiqSense <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="editorial-text-link" href="https://www.liqsense.com/privacy/private-mode" target="_blank" rel="noopener noreferrer">
              How privacy works <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
        <dl className="grid content-start gap-4">
          {features.map(({ title, text }) => (
            <div key={title} className="border-t border-[var(--border)] pt-4 lg:first:border-0 lg:first:pt-0">
              <dt className="font-semibold">{title}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <details className="mt-4 border-t border-[var(--border)] lg:mx-2">
        <summary className="cursor-pointer py-3 text-sm font-semibold text-[var(--primary)]">Engineering decisions behind LiqSense</summary>
        <div className="grid gap-4 text-sm leading-relaxed md:grid-cols-2">
          <p><strong>Interpreting protocol data.</strong> A borrower needs to understand how much collateral prices could fall before liquidation. A liquidity provider needs a history of value changes. I separated those views and labeled estimated returns so users can tell what the underlying data supports.</p>
          <p><strong>Separating identity from monitoring.</strong> I kept account IDs out of monitoring records and placed wallet labels and alert keys in an encrypted vault. Signing in does not unlock the vault. Setup traffic and infrastructure metadata can still allow correlation.</p>
        </div>
      </details>
    </article>
  );
}
