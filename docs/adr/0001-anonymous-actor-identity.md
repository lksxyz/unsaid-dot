# Anonymous actor identity: cookie primary, fingerprint signal

Visitors have no accounts, but the site needs continuity for rate limits and bans without collecting identity. The canonical Actor is a random opaque token in an httpOnly cookie, stored only as a keyed hash; ThumbmarkJS's client-side `thumbmark` is a secondary signal used to flag likely cookie resets and strengthen manual moderation, never to identify a person automatically. We rejected fingerprint-only identity because the free Thumbmark is roughly 80% unique and changes with browser updates, and we rejected the paid `visitorId` API because it sends IP and TLS data to a vendor for a problem a cookie already solves.

Consequences: clearing storage creates a new Actor; the Owner sees a possible fingerprint link and decides whether to ban it. No raw IP is stored, and Thumbmark sampling is disabled. The site must disclose that fingerprint and Turnstile signals are used for abuse prevention.
