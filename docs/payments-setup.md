# Setting up payments for Wize Premium

Wize Premium currently runs on a **mock provider**. It grants Premium for free, on one device, with no payment, and the app labels it as a demo wherever it appears. **It must be replaced before Wize charges anyone.**

This is your checklist for taking real payments: first in the iOS app with Apple, then on the web with Stripe. Each step says what to do and why. Nothing here needs code from you except where it says "developer". No keys or secrets ever go into the repository: only the variable **names** appear below.

> **Owner decision (S11 review):** the web app isn't served to the public. It is a build and test bed for the iOS app. The demo purchase therefore stays in the deployed web build, clearly labelled "Demo". **The real payment path is Apple's, in the iOS app.** Stripe (from section 1 on) is the option to use if the web app is ever offered to the public.

> Points marked **(check with an adviser)** are legal or tax matters. This checklist is a starting point, not advice.

## For the iOS app (Apple In-App Purchase)

The iOS app implements the **same `EntitlementProvider` interface** (`getEntitlement`, `subscribe`, `purchase`, `restore`, `manage`) as the mock and Stripe providers. Its entitlements carry `source: 'app-store'`, which the `Entitlement` model already allows. The screens, gates and `canUse` rules don't change.

- [ ] **Apple's rules.** Apple's App Review Guidelines (3.1.1) generally require **In-App Purchase** for digital content and subscriptions unlocked in an iOS app. Don't offer or link to the web checkout from inside the app, except where Apple's current rules for a storefront allow it (some regions, such as the US and the EU, now permit link-outs under conditions). **(check with an adviser and the current guidelines)**
- [ ] **StoreKit 2.**
  - Build the provider on StoreKit 2 (`Product.products(for:)`, `product.purchase()`, `Transaction.currentEntitlements`, `Transaction.updates`).
  - `purchase(plan)` maps `monthly` and `yearly` to two product IDs. `getEntitlement` reads verified transactions, and `subscribe` listens to `Transaction.updates`.
- [ ] **One auto-renewable subscription group**, "Wize Premium", with two levels:
  - Monthly: £4.99 (UK tier);
  - Yearly: £34.99, which saves £24.89 against twelve months.
  Being in one group means a person can only ever hold one of the two, and upgrades, downgrades and crossgrades work the way Apple's rules say.
- [ ] Set up the products in **App Store Connect**: localised names and descriptions, a review screenshot, and the subscription group display name. Complete the **Paid Apps agreement**, tax forms and banking first.
- [ ] **Server-side validation.** Don't trust the device alone.
  - Send the transaction's signed JWS (or `originalTransactionId`) to the Wize server.
  - The server verifies it with the **App Store Server API** (`Get Transaction Info`, `Get All Subscription Statuses`), using an in-app purchase key created in App Store Connect and kept only on the server.
  - The server stores the entitlement (plan, status, expiry), as for Stripe.
- [ ] **App Store Server Notifications (V2).**
  - Set the server's URL in App Store Connect, for both sandbox and production.
  - Handle `SUBSCRIBED`, `DID_RENEW`, `DID_CHANGE_RENEWAL_STATUS`, `DID_FAIL_TO_RENEW` (billing retry and grace period), `EXPIRED`, `REFUND` and `REVOKE`.
  - Verify each signed payload, and update the stored entitlement.
- [ ] **Restore via StoreKit.**
  - `restore()` calls `AppStore.sync()` and then re-reads `Transaction.currentEntitlements`. Apple requires a visible **Restore Purchases** button, which the paywall and Settings › Premium already have.
  - The same Apple ID restores on any device.
- [ ] **Manage.** `manage()` opens Apple's subscription management sheet (`showManageSubscriptions(in:)`). Cancelling and refunds are handled by Apple, so the app links to them rather than handling them itself.
- [ ] **Apple's commission.**
  - The standard rate is 30%, falling to 15% for subscriptions after a subscriber's first year.
  - The **App Store Small Business Program** charges **15%** from the start, for developers earning under US$1 million a year. Enrol before launch.
  - Prices you set include VAT. Apple remits the VAT and pays you the remainder after commission.
- [ ] **Testing.** Use a StoreKit configuration file in Xcode for local tests, sandbox testers in App Store Connect, and TestFlight. The provider contract tests (`src/platform/entitlement/provider.test.ts`) describe the behaviour the Swift provider must match.
- [ ] **One person, two stores.** If the web and iOS apps ever both sell Premium, the server must accept both Stripe webhooks and App Store notifications. It treats a person as Premium if either source says so.
- [ ] **Apple's required subscription disclosures.** On the paywall, show the title, length, price and auto-renewal terms, plus links to the privacy policy and terms of use (EULA). The paywall already shows the price and renewal wording; add the two links. **(check with an adviser)**

---

## Web (Stripe)

Everything below is the **web** option.

## 1. Stripe account and business details

- [ ] Create a Stripe account at stripe.com, with your business type (sole trader or limited company) and UK address.
- [ ] Complete identity verification and add the bank account for payouts.
- [ ] Set the **public business name** and **statement descriptor** (for example `WIZE APP`), so buyers recognise the charge on their statement.
- [ ] Add a support email address and a support URL. Stripe shows these on receipts.
- [ ] Turn on **two-factor authentication** for every person with access to the account.

## 2. VAT and tax (Stripe Tax)

- [ ] **(check with an adviser)** Decide with your accountant whether you are VAT-registered. Digital services sold to UK consumers carry 20% VAT once you pass the registration threshold. Sales to EU consumers have their own rules (the One Stop Shop, from the first sale).
- [ ] Turn on **Stripe Tax**: Settings › Tax. Add your UK VAT registration if you have one, and any other registrations.
- [ ] Set the product tax code to **"Software as a service (SaaS), personal use"** or the closest digital-services code Stripe suggests.
- [ ] Choose **tax-inclusive prices**. UK consumer prices must show the full price, and the paywall says "including VAT". With inclusive prices, £4.99 stays £4.99 and Stripe works out the VAT inside it.
- [ ] Turn on automatic **invoices and receipts** in Settings › Customer emails.

## 3. Products and prices

- [ ] Create one product, **Wize Premium**, with a short description ("Unlimited lessons, all units, advanced review, up to 3 streak freezes and detailed stats").
- [ ] Add two recurring prices in GBP, tax-inclusive:
  - **Monthly**: £4.99, billed every month.
  - **Yearly**: £34.99, billed every year. (12 × £4.99 = £59.88, so the yearly plan saves £24.89, about 41%. It works out at £2.92 a month, rounded up so it is never understated. The paywall works these out from `PRICES` in `src/domain/entitlement.ts`, which must match what Stripe charges.)
- [ ] Note the two **price IDs** (`price_…`). The server needs them, not the app.
- [ ] A free trial: see [Free trial](#free-trial) below.

### Free trial

Onboarding offers a **14-day preview** today: no card, no charge, and it ends by itself. A trial that turns into a paid plan is a different promise. Its screen is built (`OfferStep`, form `paid`) but **switched off**. Turn it on only when all of these are true:

- [ ] The server can start a trial and end it, and the app reads it back with `trial` and `expiresAt`.
- [ ] The **reminder email** really goes out 3 days before the trial ends, with the date, the price and how to cancel. The screen promises it. This needs an email address and consent to use it.
- [ ] Notices and the cooling-off right meet the UK subscription rules. The proposal found that new rules are due and could not confirm their final text. **(check with an adviser)**
- [ ] Cancelling works online in Settings › Premium, in as few steps as starting.
- [ ] **Terms** and **privacy** pages exist. Put their addresses in `OFFER_LINKS` (`src/domain/entitlement.ts`).
- [ ] The provider's `canStartTrial()` returns true only for someone who has not had a trial.

The app shows the paid trial only when `OFFER_LINKS` is set **and** the provider says a trial can start.

## 4. Payment Links or Checkout?

| | Payment Links | Checkout (via a small server) |
| --- | --- | --- |
| Setup | No code: a fixed URL per price, made in the dashboard | A server function creates a Checkout Session per purchase |
| Knowing who paid | Pass a licence key generated by the app as `client_reference_id` in the link | The server creates the key and attaches it to the session |
| Flexibility | Limited | Full: success URL, consent wording, promotion codes |
| Still needs a webhook and entitlement storage? | **Yes** | **Yes** |

**Recommendation: Checkout via a small server.** You need the server anyway for the webhook and for Restore, and Checkout lets you collect the cooling-off consent (section 10) and return the buyer to `/#/premium?checkout=done`. Payment Links are fine for a first test.

## 5. The small backend you need

Wize has no server today. Premium needs one small one. A few serverless functions are enough (Cloudflare Workers, Vercel or Netlify Functions, or AWS Lambda). The developer builds:

1. **`POST /checkout`**: takes a plan (`monthly` or `yearly`). It creates a Stripe Checkout Session in `subscription` mode with the matching price ID, tax-inclusive, with consent collection turned on. It returns the session URL.
2. **`POST /webhook`**: receives Stripe events (section 6). It **verifies the signature** with the webhook signing secret, then writes the entitlement.
3. **`GET /entitlement`**: given a licence key (or a signed session token from a magic link), returns `{ premium, plan, expiresAt, verifiedAt }`. The app caches this on the device, so Premium works offline until `expiresAt`.
4. **`POST /portal`**: creates a Stripe **customer portal** session for the buyer and returns its URL (section 7).
5. **`POST /restore`**: takes an email address and sends a magic link (or the licence key) to it (section 8).

**Entitlement storage.** Use a small database (Cloudflare D1 or KV, Supabase, or DynamoDB). It needs one record per buyer: the email, a random **licence key**, the Stripe customer and subscription IDs, the plan, the status and the current period end. Keep nothing else. **Journal text never goes to the server.**

The browser only ever holds the **publishable** key. The **secret key** and the **webhook signing secret** live only in the server's environment.

## 6. Webhook events to handle

In Stripe › Developers › Webhooks, add your `/webhook` URL and subscribe to:

- [ ] `checkout.session.completed`: create the buyer record and licence key, and email the key with the receipt.
- [ ] `customer.subscription.created` and `customer.subscription.updated`: store the plan, status and `current_period_end`. Treat `active` and `trialing` as Premium. A subscription set to cancel at the period end stays Premium until then.
- [ ] `customer.subscription.deleted`: Premium ends. Set `premium: false`.
- [ ] `invoice.paid`: extend `expiresAt` to the new period end.
- [ ] `invoice.payment_failed`: keep Premium through Stripe's retry period (Smart Retries), and let Stripe email the buyer to update their card.
- [ ] `charge.refunded`: if you refund in full, end Premium.

Make the handler **idempotent**: store each event ID and ignore repeats.

## 7. The customer portal (Manage subscription)

- [ ] In Settings › Billing › Customer portal, allow buyers to cancel (at the end of the period), switch between monthly and yearly, update their card and see invoices.
- [ ] Set the portal's return URL to your site's `/#/settings`.
- [ ] Settings › Premium › **Manage subscription** calls `manage()`, which opens the portal through `POST /portal`.

## 8. Restore across devices

Without accounts, a buyer proves who they are on a new device in one of two ways:

- **Email magic link (recommended).** They enter the email they paid with. The server emails a one-time link (valid for 15 minutes) that opens Wize and stores a signed token. The app then calls `GET /entitlement`.
- **Licence key.** The receipt email includes the key. They paste it into Restore.

Either way, **Restore purchases** on the paywall and in Settings calls `restore()`. You need an email-sending service for this (Postmark, Resend or Amazon SES), with SPF and DKIM set up for your domain.

## 9. Test mode and live mode; environment variables

- [ ] Build and test everything in **test mode** first. Use test cards (`4242 4242 4242 4242`) and the Stripe CLI (`stripe listen --forward-to …/webhook`).
- [ ] Use the **test clock** to check renewals, a failed payment, cancellation at the period end and a refund.
- [ ] Repeat the steps in live mode: products, prices, webhook endpoint and portal settings are separate in live mode.

Environment variables, **names only**. Set the values in your hosting dashboards and never commit them:

| Where | Name | What |
| --- | --- | --- |
| App build (public) | `VITE_PAYMENTS_PROVIDER` | `mock` (default) or `stripe` |
| App build (public) | `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_test_…` or `pk_live_…` |
| App build (public) | `VITE_PAYMENTS_API_URL` | `https://…` base URL of the server |
| Server (secret) | `STRIPE_SECRET_KEY` | `sk_test_…` or `sk_live_…` |
| Server (secret) | `STRIPE_WEBHOOK_SECRET` | `whsec_…` |
| Server | `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY` | the two price IDs |
| Server (secret) | `ENTITLEMENT_SIGNING_KEY` | signs magic-link and session tokens |
| Server (secret) | `EMAIL_API_KEY` | the email provider's key |
| Server | `APP_URL` | your site's URL, for return links |

**The deploy workflow doesn't pass these yet.** `.github/workflows/deploy.yml` runs a plain `npm run build`, so a developer must add the three values as repository **variables** (Settings › Secrets and variables › Actions › Variables) and add an `env:` block to that build step:

```yaml
      - run: npm run build
        env:
          VITE_PAYMENTS_PROVIDER: ${{ vars.VITE_PAYMENTS_PROVIDER }}
          VITE_STRIPE_PUBLISHABLE_KEY: ${{ vars.VITE_STRIPE_PUBLISHABLE_KEY }}
          VITE_PAYMENTS_API_URL: ${{ vars.VITE_PAYMENTS_API_URL }}
```

The `npm run e2e` step builds again, so give it the same `env:` block, or keep e2e on the mock on purpose. `vite build` stops with an error if `VITE_PAYMENTS_PROVIDER` is anything other than `mock` or `stripe`, or is `stripe` without the other two values.

## 10. Privacy policy, terms, refunds and cancellation

All of this section is **(check with an adviser)**. UK consumer law on subscriptions is changing, so confirm what applies on the day you launch.

- [ ] **Privacy policy.** Today Wize says "no server, no account and no analytics". With payments, that changes for buyers. Update the policy and the Settings › Privacy text to say:
  - what you keep: email, licence key, plan and Stripe or Apple IDs;
  - why: to provide Premium and restore it;
  - who processes it: Stripe or Apple, your host and your email provider;
  - how long you keep it;
  - how to ask for it to be deleted.
  Journals and reflections still never leave the device: say so.
- [ ] **Terms of sale**: the price, renewal, how to cancel, what happens when Premium ends (nothing is deleted; free limits return) and how to contact you. Publish them at a stable URL. Stripe's consent checkbox (below) needs it, and so does the paywall.
- [ ] **14-day right to cancel (Consumer Contracts Regulations 2013).** Decide whether Premium is **digital content** or a **service**. Ongoing access to features and stats arguably makes it a service. **(check with an adviser)**
  - **If it is digital content:** the right to cancel ends once supply starts, but only if the buyer **expressly agreed** to immediate supply **and acknowledged** they lose the right.
  - **If it is a service:** the buyer keeps the 14-day right even after asking it to start straight away. If they cancel within 14 days, you refund the price minus a **proportionate amount** for the days already provided. They must have asked expressly for the service to start in the cancellation period.
- [ ] **Collecting that consent in Stripe Checkout.**
  - Set `consent_collection.terms_of_service = 'required'`. This needs your **terms of service URL** set in the Stripe Dashboard (Settings › Public details), or Checkout refuses it.
  - Put the waiver or acknowledgement next to the checkbox with `custom_text.terms_of_service_acceptance.message`, for example:

    > "I agree to the [terms](…). I want Premium to start now, and I understand that I lose my 14-day right to cancel once it starts (or, if it is a service, that I'll pay for the days used if I cancel within 14 days)."

  - Stripe records the acceptance on the Checkout Session (`consent.terms_of_service`). Keep it with the buyer's record.
- [ ] **Digital Markets, Competition and Consumers Act 2024 (DMCC), subscription contracts (Part 4, Chapter 2).** This adds new duties for subscriptions. **Check when these rules come into force:** the government said not before spring 2026, and the secondary legislation sets the date. When they apply, expect:
  - **Clear pre-contract information**: the price, how often it renews, and how to end it, given up front and again in a confirmation.
  - **Reminder notices** before each renewal: for monthly plans, at least every six months; for yearly plans, before each renewal. Check the exact timing.
  - **A renewal cooling-off period**: a new 14-day cooling-off window when a contract of 12 months or more renews (the yearly plan), as well as at the start.
  - **Easy exit**: ending the subscription must be possible in a single, straightforward step, online, with no obstacles. Stripe's customer portal and Apple's subscription sheet can meet this; check the flow.
  - **Refunds** in a cooling-off period, less a proportionate amount for use where the rules allow.
- [ ] **Cancellation** must be as easy as signing up. The portal does this. Premium continues to the end of the paid period, and the paywall already says so.
- [ ] **Refund policy.** Decide it (for example, a refund on request within 14 days) and write it into the terms.

## 11. The iOS app

See **For the iOS app** at the top. Apple's in-app purchase rules apply to the iOS app whatever the web does.

## 12. Switching `services.ts` from the mock to Stripe (developer)

1. Build the server (sections 5 to 8) and test it in Stripe test mode.
2. Implement `src/platform/entitlement/stripeProvider.ts`. Each method's intended flow is written in its header comment:
   - `purchase` calls `POST /checkout` and redirects;
   - `restore` uses a magic link or licence key;
   - `manage` calls `POST /portal`;
   - `getEntitlement` reads a cached, versioned document refreshed from `GET /entitlement`, and `subscribe` tells listeners when it changes.
   Keep all network calls out of tests: test against a fake server.
3. Run the provider contract tests in `src/platform/entitlement/provider.test.ts` against the Stripe provider, with a fake server.
4. Handle the return from Checkout (`/#/premium?checkout=done`): refresh the entitlement and show "Premium is on".
5. Set `VITE_PAYMENTS_PROVIDER=stripe`, `VITE_STRIPE_PUBLISHABLE_KEY` and `VITE_PAYMENTS_API_URL` for the build. `app/services.ts` then chooses Stripe through `choosePaymentsProvider`. Without a complete config, the app refuses to choose Stripe, and `vite build` stops with an error, so an unconfigured Stripe can never ship.
6. Check that the paywall no longer shows the **Demo** notice. It disappears once the provider's `demo` is false, and the button then reads "Subscribe for £4.99 a month".
7. Decide what happens to demo Premium already turned on in people's browsers. The Stripe provider ignores `wize.entitlement`, so it simply ends.
8. Update the privacy policy, the terms and the release notes, then switch to live keys.
