# BEP-736 Gas

What post-quantum signature verification actually costs on BNB Smart Chain.

**Live:** https://bep736.vercel.app

---

## The finding

BEP-736 adds two precompiles to BNB Smart Chain for verifying post-quantum
signatures. The figure being quoted everywhere is the precompile's fixed fee:
**9,000 gas** for ML-DSA-65.

That fee is roughly **4% of what a verification actually costs.**

An ML-DSA-65 verification takes 5,293 bytes of input — a 1,952-byte public key,
a 32-byte message and a 3,309-byte signature. Delivering that data costs far
more than checking it, and BSC prices it in a way most people have not
accounted for.

### Why

BSC enabled EIP-7623 in the Pascal hardfork ([BEP-496][bep496], status
*Enabled*). It introduces a floor price for calldata:

```
tokens   = zero_bytes + nonzero_bytes * 4
standard = 4  * tokens + execution_gas
floor    = 10 * tokens

tx.gasUsed = 21,000 + max(standard, floor)
```

("Token" is the spec's unit for measuring calldata. It has nothing to do with
coins. One byte counts as four.)

A transaction carrying a large signature but doing little computation falls
under the floor, which charges **40 gas per non-zero byte instead of 16** and
ignores execution entirely. A post-quantum signature is precisely that shape.

The floor stops applying only once the transaction performs ~127,000 gas of
other work. The precompile call is 9,000. It is not close.

### Numbers

One verification, nothing else in the transaction. Excludes the flat 21,000
every transaction pays.

| Scheme | Input | Fixed fee | Floor | Cost per signature | vs ECDSA |
|---|---:|---:|---:|---:|---:|
| ML-DSA-65 | 5,293 B | 9,000 | 211,090 | **211,090** | 52× |
| SLH-DSA-SHA2-128s | 7,920 B | 30,000 | 315,870 | **315,870** | 78× |
| ECDSA (ecrecover) | 65 B | 3,000 | 2,600 | 4,049 | baseline |

The design consequence: do not sign every transaction with a post-quantum key.
Use the post-quantum key as a root of trust that authorises a cheap secp256k1
session key, and pay the large cost only at enrolment, rotation and recovery.

---

## Status — read this before citing the numbers

**BEP-736 is a draft, and these figures are calculated, not measured.**

Every number comes from arithmetic over published constants. Nothing here has
been observed on a live chain. The model makes two assumptions worth knowing:

- the signature travels as transaction calldata, and
- about 1 byte in 256 is zero (signatures are effectively random).

Chapel testnet activates **21 December 2026, 06:30 UTC**. The figures will be
checked against it and this repository updated with whatever the chain reports
— including if the prediction turns out wrong.

---

## Sources

| | |
|---|---|
| [BEP-736][bep736] | Precompile addresses, input sizes, fixed gas |
| [BEP-496][bep496] | EIP-7623 calldata pricing on BSC |
| [FIPS 204][fips204] | ML-DSA key and signature encodings |
| [FIPS 205][fips205] | SLH-DSA key and signature encodings |

[bep736]: https://github.com/bnb-chain/BEPs/blob/master/BEPs/BEP-736.md
[bep496]: https://github.com/bnb-chain/BEPs/blob/master/BEPs/BEP-496.md
[fips204]: https://csrc.nist.gov/pubs/fips/204/final
[fips205]: https://csrc.nist.gov/pubs/fips/205/final

---

## The model

All figures on the site come from one file, [`lib/gas.ts`](lib/gas.ts), rather
than being written into the page. Correct a constant there and every number on
the site follows.

```ts
computeGas({ scheme: getScheme("mldsa65"), otherExecutionGas: 0 });
// → { floorBinds: true, marginalGas: 211090, totalGas: 232090, ... }
```

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

Next.js, TypeScript and Tailwind. Components from [React Bits][rb] and
[Magic UI][mu], credited in source.

[rb]: https://reactbits.dev
[mu]: https://magicui.design

---

Not affiliated with BNB Chain.
