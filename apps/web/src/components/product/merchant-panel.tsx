'use client';
import { useRef, useState } from 'react';
import { amount, api, errorText, jsonMutation, positiveInteger, time, type Claim, type Offer } from './api';
import { Identifier, SectionTitle, Status } from './primitives';
import { ResourceIdentity, resourceDescription, resourceName } from './resource-presentation';

export function MerchantPanel({ offers, claims, fresh, refresh }: { offers: Offer[]; claims: Claim[]; fresh: boolean; refresh: () => Promise<void> }) {
  return (
    <>
      <section id="offers" className="pc-section" tabIndex={-1} aria-label="Report offers">
        <SectionTitle title="Report offers" detail="Change the price or availability for future quotes. An accepted quote keeps its original price." />
        {offers.length ? (
          <div className="pc-merchant-offers">{offers.map(offer => <PriceEditor key={offer.id} offer={offer} fresh={fresh} refresh={refresh} />)}</div>
        ) : (
          <div className="pc-empty">
            <strong>No report offers</strong>
            <p>Reports assigned to this merchant will appear here with their price and availability.</p>
          </div>
        )}
        <p className="pc-section-note">Only owners with valid report access can read a purchased report.</p>
      </section>
      <section id="claim-audit" className="pc-section" tabIndex={-1} aria-label="Claim history">
        <SectionTitle title="Claim history" detail="Review payout status, the observed amount and the separate transaction hash." />
        {claims.length ? (
          <div className="pc-attempts">
            {claims.map(claim => (
              <article className="pc-attempt" key={claim.id}>
                <div className="pc-row">
                  <h3>{claim.status === 'confirmed' ? 'Claimed by merchant' : 'Saved merchant claim'}</h3>
                  <Status value={claim.status} />
                </div>
                <dl className="pc-policy-facts">
                  <div><dt>Observed claim amount</dt><dd className="pc-amount">{amount(claim.observedClaimAmountStroops)}</dd></div>
                  <div><dt>Confirmed at</dt><dd>{time(claim.confirmedAt)}</dd></div>
                </dl>
                <details>
                  <summary>Claim identities</summary>
                  <div className="pc-id-grid">
                    <Identifier label="Claim ID" value={claim.id} />
                    <Identifier label="Separate claim hash" value={claim.txHash} />
                  </div>
                </details>
              </article>
            ))}
          </div>
        ) : (
          <div className="pc-empty">
            <strong>No claims recorded</strong>
            <p>After you prepare and sign a claim, its payout record will appear here when available.</p>
            <a href="#claims">Go to pending funds</a>
          </div>
        )}
      </section>
    </>
  );
}

function PriceEditor({ offer, fresh, refresh }: { offer: Offer; fresh: boolean; refresh: () => Promise<void> }) {
  const [price, setPrice] = useState(offer.priceStroops);
  const [enabled, setEnabled] = useState(offer.enabled);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);
  const validPrice = positiveInteger(price);

  return (
    <article className="pc-price-editor">
      <div className="pc-offer-record">
        <div className="pc-row">
          <h3>{resourceName(offer.resourceKey)}</h3>
          <Status value={offer.enabled ? 'enabled' : 'disabled'} />
        </div>
        <p>{resourceDescription(offer.resourceKey, offer.description)}</p>
        <p className="pc-caption">{offer.isDemo ? 'Fictional report' : 'Resource metadata'}</p>
        <div className="pc-offer-price">
          <span className="pc-caption">Current offer price</span>
          <strong className="pc-amount">{amount(offer.priceStroops)}</strong>
          <code>{offer.priceStroops} stroops</code>
        </div>
        <ResourceIdentity resourceKey={offer.resourceKey} />
      </div>
      <form onSubmit={async e => {
        e.preventDefault();
        if (lock.current || !fresh || !validPrice) return;
        lock.current = true;
        setBusy(true);
        setNotice('');
        setError('');
        try {
          await api(`/api/v1/merchant/resources/${encodeURIComponent(offer.id)}`, jsonMutation('PATCH', { priceStroops: price, enabled }));
          await refresh();
          setNotice('Future offer saved. Existing quotes keep their original terms.');
        } catch (failure) {
          setError(`Price update could not be confirmed. ${errorText(failure)} Refresh console state to check the saved offer.`);
        } finally {
          lock.current = false;
          setBusy(false);
        }
      }}>
        <label htmlFor={`price-${offer.id}`}>
          Future price in integer stroops
          <input id={`price-${offer.id}`} aria-describedby={`price-help-${offer.id}`} inputMode="numeric" pattern="[1-9][0-9]*" value={price} onChange={e => { setPrice(e.target.value); setNotice(''); }} required maxLength={39} disabled={busy} />
        </label>
        <p className="pc-caption" id={`price-help-${offer.id}`}>
          {validPrice ? <span className="pc-amount">{amount(price)}</span> : 'Enter a positive whole number within the supported stroop range.'}
        </p>
        <label className="pc-check"><input type="checkbox" checked={enabled} onChange={e => { setEnabled(e.target.checked); setNotice(''); }} disabled={busy} />Offer enabled for future quotes</label>
        <button className="pc-button pc-primary" disabled={busy || !fresh || !validPrice} type="submit">{busy ? 'Saving…' : 'Save future price'}</button>
        {notice && <p role="status" className="pc-success">{notice}</p>}
        {error && <p role="alert" className="pc-error">{error}</p>}
      </form>
    </article>
  );
}
