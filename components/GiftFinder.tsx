"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import styles from "./GiftFinder.module.css";
import { sampleInput, sampleRecommendation } from "@/lib/demo-data";
import { parseInterests, validateRecipientInput } from "@/lib/validation";
import type { RecipientInput, RecommendationResponse } from "@/lib/types";

const currencyOptions = [
  { code: "USD", label: "USD · US dollar" },
  { code: "CAD", label: "CAD · Canadian dollar" },
  { code: "EUR", label: "EUR · Euro" },
  { code: "GBP", label: "GBP · British pound" },
];

const elfProfiles = [
  {
    key: "practical",
    name: "The Practical Elf",
    tagline: "EVERYDAY VALUE",
    objective: "Finds the most useful, durable idea that stays within budget.",
    portrait: "/elf-practical.png",
    width: 152,
    height: 268,
  },
  {
    key: "sentimental",
    name: "The Sentimental Elf",
    tagline: "MEANING & MEMORIES",
    objective: "Looks for a personal touch connected to the interests you shared.",
    portrait: "/elf-sentimental.png",
    width: 121,
    height: 189,
  },
  {
    key: "chaotic",
    name: "The Chaotic Elf",
    tagline: "A FUN SURPRISE",
    objective: "Finds a playful curveball that still fits the interests and budget.",
    portrait: "/elf-chaotic.png",
    width: 205,
    height: 236,
  },
] as const;

const elfCharacterClasses = {
  practical: {
    card: styles["elf-practical"],
    stage: styles["elf-stage-practical"],
    portrait: styles["elf-portrait-practical"],
  },
  sentimental: {
    card: styles["elf-sentimental"],
    stage: styles["elf-stage-sentimental"],
    portrait: styles["elf-portrait-sentimental"],
  },
  chaotic: {
    card: styles["elf-chaotic"],
    stage: styles["elf-stage-chaotic"],
    portrait: styles["elf-portrait-chaotic"],
  },
} as const;

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function SantaPortrait() {
  return (
    <svg className={styles["santa-portrait"]} viewBox="0 0 180 220" role="img" aria-label="Santa Claus listening to the elves">
      <ellipse cx="90" cy="212" rx="51" ry="7" fill="rgba(26, 48, 35, .16)" />
      <g className={styles["santa-body"]}>
        <path d="M31 207c4-39 23-58 59-60 37 2 56 21 59 60H31Z" fill="#a92f3b" />
        <path d="M49 164c-15 3-24 15-27 31l18 8 20-30" fill="#b73741" />
        <path d="M131 164c16 3 24 15 27 31l-18 8-20-30" fill="#b73741" />
        <path d="M25 192l18 7-2 12-22-8zM137 199l18-7 6 11-22 8z" fill="#f8f5ed" />
        <path d="M83 151h14l12 20-19 15-19-15z" fill="#fffaf0" />
        <path d="M45 187h90v14H45z" fill="#24372d" />
        <path d="M82 184h17v20H82z" fill="#e4b74f" />
        <path d="M86 188h9v12h-9z" fill="#fff0bd" />
      </g>
      <g className={styles["santa-listening-head"]}>
        <circle cx="48" cy="91" r="12" fill="#f6eee0" />
        <circle cx="132" cy="91" r="12" fill="#f6eee0" />
        <circle cx="90" cy="86" r="43" fill="#f2c49d" />
        <path d="M51 105c1 26 17 47 39 49 22-2 38-23 39-49-7 11-15 13-22 6-9 13-25 13-34 0-7 7-15 5-22-6Z" fill="#faf8f1" />
        <path d="M49 59c5-30 26-45 51-43 24 2 39 18 47 42-23-12-59-11-95 13-8-2-9-6-3-12Z" fill="#a92f3b" />
        <path d="M47 65c25-19 64-25 101-9 8 4 7 14 0 18-35-15-71-9-101 9-9-2-9-12 0-18Z" fill="#fffaf0" />
        <circle cx="149" cy="49" r="12" fill="#fffaf0" />
        <path d="M67 80c6-5 12-5 18-1M102 79c6-4 12-4 18 1" fill="none" stroke="#704b3c" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="76" cy="91" rx="3.5" ry="4.5" fill="#29362e" />
        <ellipse cx="111" cy="91" rx="3.5" ry="4.5" fill="#29362e" />
        <circle cx="93" cy="102" r="8" fill="#ce7567" />
        <path d="M77 113c6-8 12-9 17-3 5-6 12-5 18 3-7 7-14 8-18 5-5 3-11 2-17-5Z" fill="#fffaf0" />
        <path d="M57 99c-5 10-3 20 3 27l11-8M124 118l11 8c7-8 8-18 2-27" fill="#f8f5ed" />
      </g>
      <g className={styles["santa-gesture"]}>
        <path d="M143 170c9-8 15-19 15-29 0-6 8-8 10-2 2 6 0 12-2 17 5-7 13-8 14-1 1 5-4 10-9 13 7-2 12 2 10 7-2 5-9 7-16 5-7 0-14-3-22-10Z" fill="#f4c59d" />
        <path d="M144 169c7-5 12-13 13-21l10 5c-3 8-7 14-13 21Z" fill="#fffaf0" />
      </g>
    </svg>
  );
}

export default function GiftFinder() {
  const [interestsText, setInterestsText] = useState("");
  const [budgetText, setBudgetText] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ interests?: string; budgetAmount?: string }>({});
  const resultRef = useRef<HTMLElement | null>(null);
  const interestsRef = useRef<HTMLTextAreaElement | null>(null);

  function scrollToResults() {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior, block: "start" }));
  }

  const currentInput: RecipientInput = {
    interests: parseInterests(interestsText),
    budgetAmount: Number(budgetText),
    currency,
  };

  async function findIdeas(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (loading) return;

    const validation = validateRecipientInput(currentInput);
    if (!validation.ok) {
      setFieldErrors(
        validation.field === "interests"
          ? { interests: validation.message }
          : validation.field === "budgetAmount"
            ? { budgetAmount: validation.message }
            : { interests: validation.message },
      );
      setError("");
      if (validation.field === "interests") interestsRef.current?.focus();
      if (validation.field === "budgetAmount") document.getElementById("budget")?.focus();
      return;
    }

    setFieldErrors({});
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.value),
      });
      const payload = (await response.json()) as RecommendationResponse | { error?: string };
      if (!response.ok || !("suggestions" in payload)) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Gift ideas could not be created. Please try again.",
        );
      }
      setResult(payload);
      scrollToResults();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function loadSampleDemo() {
    setInterestsText(sampleInput.interests.join(", "));
    setBudgetText(String(sampleInput.budgetAmount));
    setCurrency(sampleInput.currency);
    setFieldErrors({});
    setError("");
    setResult(sampleRecommendation);
    scrollToResults();
  }

  function editInterests() {
    interestsRef.current?.focus();
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.scrollTo({ top: 0, behavior });
  }

  const selectedGift = result?.suggestions.find((gift) => gift.id === result.santaPickId);

  return (
    <main className={styles['page-shell']}>
      <header className={styles['site-header']}>
        <a className={styles['brand']} href="#top" aria-label="Santa’s Workshop home">
          <span className={styles['brand-copy']}>
            <span className={styles['brand-name']}>Santa’s Workshop</span>
            <span className={styles['brand-subtitle']}>AI GIFT FINDER</span>
          </span>
        </a>
        <a className={styles['header-note']} href="#gift-form">
          Made for thoughtful giving <span aria-hidden="true">↘</span>
        </a>
      </header>

      <section className={styles['hero']} id="top" aria-labelledby="hero-title">
        <div className={styles['hero-copy']}>
          <p className={styles['eyebrow']}><span className={styles['eyebrow-dot']} /> A LITTLE NORTH POLE MAGIC</p>
          <h1 id="hero-title">Find a gift with a little <em>North Pole magic.</em></h1>
          <p className={styles['hero-intro']}>
            Tell us what they love and your budget. The elves will debate; Santa will choose.
          </p>
        </div>
        <figure className={styles['workshop-hero']}>
          <Image
            className={styles['workshop-photo']}
            src="/santa-workshop.png"
            alt="A warmly decorated Christmas workshop with a lit tree, fireplace, stockings, and wrapped gifts."
            fill
            unoptimized
            sizes="(max-width: 600px) 100vw, (max-width: 860px) 40vw, 500px"
            priority
          />
          <span className={styles['workshop-badge']}>THE NORTH POLE</span>
          <figcaption className={styles['workshop-caption']}>
            <span>STEP INSIDE</span>
            <strong>Santa’s Workshop</strong>
            <span>Thoughtful ideas, wrapped with care.</span>
          </figcaption>
        </figure>
      </section>

      <ul className={styles['hero-lenses']} aria-label="What each elf looks for">
        <li><span className={styles['lens-number']}>01</span><span><b>Practical</b><small>Useful and in budget</small></span></li>
        <li><span className={styles['lens-number']}>02</span><span><b>Sentimental</b><small>Meaningful and personal</small></span></li>
        <li><span className={styles['lens-number']}>03</span><span><b>Chaotic</b><small>Playful and unexpected</small></span></li>
      </ul>

      <section className={styles['finder-layout']} aria-label="Gift finder">
        <form className={styles['form-card']} id="gift-form" onSubmit={findIdeas} noValidate>
          <div className={styles['card-heading']}>
            <span className={styles['step-number']}>01</span>
            <div>
              <p className={styles['eyebrow']}>START WITH THE GOOD STUFF</p>
              <h2>Who are we shopping for?</h2>
            </div>
          </div>

          <label className={styles['field-label']} htmlFor="interests">What do they love?</label>
          <textarea
            ref={interestsRef}
            id="interests"
            name="interests"
            rows={3}
            maxLength={680}
            placeholder="Hiking, baking, mystery novels…"
            value={interestsText}
            onChange={(event) => {
              setInterestsText(event.target.value);
              setResult(null);
              setError("");
              if (fieldErrors.interests) setFieldErrors((current) => ({ ...current, interests: undefined }));
            }}
            aria-describedby={fieldErrors.interests ? "interests-error interests-hint" : "interests-hint"}
            aria-invalid={Boolean(fieldErrors.interests)}
          />
          {fieldErrors.interests ? <p className={styles['field-error']} id="interests-error">{fieldErrors.interests}</p> : null}
          <p className={styles['field-hint']} id="interests-hint">Separate up to 8 interests with commas or line breaks.</p>

          <div className={styles['budget-heading']}>
            <label className={styles['field-label']} htmlFor="budget">Budget</label>
            <span className={styles['field-caption']}>A little can go a long way.</span>
          </div>
          <div className={styles['budget-row']}>
            <div className={styles['amount-wrap']}>
              <span className={styles['currency-sign']} aria-hidden="true">{currency === "EUR" ? "€" : currency === "GBP" ? "£" : "$"}</span>
              <input
                id="budget"
                name="budget"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                placeholder="50"
                value={budgetText}
                onChange={(event) => {
                  setBudgetText(event.target.value);
                  setResult(null);
                  setError("");
                  if (fieldErrors.budgetAmount) setFieldErrors((current) => ({ ...current, budgetAmount: undefined }));
                }}
                aria-describedby={fieldErrors.budgetAmount ? "budget-error" : undefined}
                aria-invalid={Boolean(fieldErrors.budgetAmount)}
              />
            </div>
            <label className={styles['sr-only']} htmlFor="currency">Currency</label>
            <select id="currency" name="currency" value={currency} onChange={(event) => {
              setCurrency(event.target.value);
              setResult(null);
              setError("");
            }}>
              {currencyOptions.map((option) => <option key={option.code} value={option.code}>{option.code}</option>)}
            </select>
          </div>
          {fieldErrors.budgetAmount ? <p className={styles['field-error']} id="budget-error">{fieldErrors.budgetAmount}</p> : null}

          <button className={styles['primary-button']} type="submit" disabled={loading}>
            {loading ? <><span className={styles['button-spinner']} aria-hidden="true" /> Finding ideas…</> : <>Find gift ideas <span aria-hidden="true">↗</span></>}
          </button>
          <button className={styles['sample-button']} type="button" onClick={loadSampleDemo} disabled={loading}>
            Preview sample demo <span aria-hidden="true">→</span>
          </button>
          <p className={styles['privacy-note']}><span aria-hidden="true">♧</span> Use fictional details. Don’t enter private information. Interests are sent to the AI provider for this request and aren’t stored by this app.</p>
        </form>

        <aside className={styles['aside-column']}>
          <div className={styles['promise-card']}>
            <p className={styles['eyebrow']}>THOUGHTFUL, NOT COMPLICATED</p>
            <h2>Good ideas begin with listening.</h2>
            <p className={styles['promise-copy']}>A few interests and a clear budget are all Santa needs. No account, no wishlist, no guesswork.</p>
            <div className={styles['promise-list']}>
              <span><b>01</b> Ideas that fit their interests</span>
              <span><b>02</b> Every estimate within budget</span>
              <span><b>03</b> One clear choice from Santa</span>
            </div>
            <span className={styles['promise-signature']}>With care, from the North Pole</span>
          </div>
          <div className={styles['privacy-card']}>
            <span className={styles['privacy-icon']} aria-hidden="true">◇</span>
            <div><strong>Made for make-believe recipients</strong><p>Keep real names and personal details out of the workshop.</p></div>
          </div>
        </aside>
      </section>

      {loading ? (
        <section className={styles['loading-card']} role="status" aria-live="polite" aria-busy="true">
          <div className={styles['loading-elves']} aria-hidden="true"><span /><span /><span /></div>
          <div><p className={styles['eyebrow']}>THE ELVES ARE ON IT</p><h2>Comparing notes and wrapping up ideas…</h2><p>Santa is saving the final word for last.</p></div>
        </section>
      ) : null}

      {error ? (
        <div className={styles['error-notice']} role="alert">
          <span className={styles['notice-icon']} aria-hidden="true">!</span>
          <div><strong>We couldn’t reach the workshop.</strong><p>{error}</p></div>
          <button type="button" onClick={() => void findIdeas()} className={styles['retry-button']}>Try again</button>
        </div>
      ) : null}

      {result ? (
        <section className={styles['results']} ref={resultRef} aria-labelledby="results-title" aria-live="polite">
          <div className={styles['results-heading']}>
            <div><p className={styles['eyebrow']}><span className={styles['eyebrow-dot']} /> THE WORKSHOP’S SHORTLIST</p><h2 id="results-title">A few good things to give.</h2></div>
            <span className={`${styles["source-badge"]} ${result.source === "demo" ? styles["source-badge-demo"] : ""}`}>
              {result.source === "demo" ? "Sample demo · not live AI" : "Generated with AI"}
            </span>
          </div>

          <p className={styles['catalog-note']}>
            {result.source === "demo"
              ? `A sample shortlist from the ${result.catalogSize}-gift workshop library.`
              : `The elves picked three ideas from the ${result.catalogSize}-gift workshop library.`}
          </p>

          {result.source === "demo" ? <p className={styles['demo-explainer']}>These example gifts are preloaded for a fictional recipient. They are sample content, not a live AI response.</p> : null}

          <div className={styles['gift-grid']}>
            {result.suggestions.map((gift, index) => (
              <article className={`${styles["gift-card"]} ${gift.id === result.santaPickId ? styles["gift-card-chosen"] : ""}`} key={gift.id}>
                <div className={styles['gift-card-top']}><span className={styles['gift-index']}>IDEA 0{index + 1}</span>{gift.id === result.santaPickId ? <span className={styles['chosen-label']}>SANTA’S PICK</span> : null}</div>
                <h3>{gift.title}</h3>
                <p className={styles['gift-price']}><span>Estimated price</span><strong>{formatPrice(gift.estimatedPrice, gift.currency)}</strong></p>
                <p className={styles['gift-reason']}>{gift.whyItFits}</p>
                <div className={styles['interest-tags']} aria-label="Matching interests">{gift.matchingInterests.map((interest) => <span key={interest}>{interest}</span>)}</div>
              </article>
            ))}
          </div>

          <section className={styles['debate-section']} aria-labelledby="debate-title">
            <div className={styles['section-kicker']}>
              <span className={styles['section-number']}>02</span>
              <div>
                <p className={styles['eyebrow']}>THREE ELVES MAKE THEIR CASE</p>
                <h2 id="debate-title">The workshop conversation</h2>
              </div>
            </div>

            <div className={styles['conversation-room']}>
              <div className={styles['elves-room']}>
                <div className={styles['room-label']}>
                  <span>THE ELF COUNCIL</span>
                  <span>3 VOICES · 1 SHORTLIST</span>
                </div>
                <div className={styles['debate-grid']}>
                  {elfProfiles.map((elf) => {
                    const character = elfCharacterClasses[elf.key];
                    return (
                      <article className={`${styles["elf-message"]} ${character.card}`} key={elf.key}>
                        <div className={`${styles["elf-character-stage"]} ${character.stage}`} aria-hidden="true">
                          <Image
                            className={`${styles["elf-character-image"]} ${character.portrait}`}
                            src={elf.portrait}
                            width={elf.width}
                            height={elf.height}
                            sizes="(max-width: 600px) 100px, 140px"
                            unoptimized
                            alt=""
                          />
                        </div>
                        <div className={styles["elf-heading"]}>
                          <div>
                            <h3>{elf.name}</h3>
                            <span>{elf.tagline}</span>
                          </div>
                        </div>
                        <p className={styles['elf-objective']}>{elf.objective}</p>
                        <blockquote className={styles['elf-quote']}>{result.elfDebate[elf.key]}</blockquote>
                      </article>
                    );
                  })}
                </div>
              </div>

              {selectedGift ? (
                <aside className={styles['santa-panel']} aria-labelledby="santa-title">
                  <div className={styles['santa-panel-top']}><span>THE FINAL WORD</span></div>
                  <div className={styles['santa-portrait-stage']}>
                    <SantaPortrait />
                  </div>
                  <h3 id="santa-title" className={styles['santa-name']}>Santa Claus</h3>
                  <p className={styles['santa-listening']}>LISTENING TO HIS ELVES</p>
                  <p className={styles['santa-preface']}>“I’ve heard everyone out. Here’s my pick.”</p>
                  <div className={styles['santa-choice']}>
                    <span>SANTA’S PICK</span>
                    <strong>{selectedGift.title}</strong>
                    <b>{formatPrice(selectedGift.estimatedPrice, selectedGift.currency)}</b>
                  </div>
                  <p className={styles['santa-reason']}>{result.santaReason}</p>
                </aside>
              ) : null}
            </div>
          </section>

          <div className={styles['result-actions']}>
            <button className={`${styles['primary-button']} ${styles['compact-button']}`} type="button" onClick={() => void findIdeas()} disabled={loading}>Ask the elves again <span aria-hidden="true">↻</span></button>
            <button className={styles['edit-button']} type="button" onClick={editInterests}>Edit interests</button>
          </div>
        </section>
      ) : (
        <section className={styles['empty-results']} aria-label="Gift results will appear here">
          <div className={styles['empty-art']} aria-hidden="true"><span className={`${styles['empty-orbit']} ${styles['orbit-one']}`} /><span className={`${styles['empty-orbit']} ${styles['orbit-two']}`} /><span className={styles['empty-gift']} /></div>
          <div><p className={styles['eyebrow']}>A NOTE FROM THE WORKSHOP</p><h2>Your shortlist will be wrapped up right here.</h2><p>Once you share a few interests and a budget, the elves will get to work.</p></div>
        </section>
      )}

      <footer className={styles['site-footer']}><span>Santa’s Workshop · Made for thoughtful giving</span><span>Fictional details only, please.</span></footer>
    </main>
  );
}
