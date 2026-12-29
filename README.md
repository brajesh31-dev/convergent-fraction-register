# Convergent Fraction Register

A local symbolic arithmetic workbench for finite regular continued fractions. Declare a bounded rational ratio, see the finite quotient sequence, inspect exact rational convergents of successive prefixes, and compare exact absolute errors to the declared target. This is pure number theory education, not real-data approximation, navigation, forecasting, finance, engineering or security use.

![Original convergent ladder illustration](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/convergent-fraction-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Explore prefix ratios

Use integer numerator p and denominator q satisfying 0≤p≤q≤64 and q≥1. A draft is processed independently; invalid drafts do not change the applied ladder or table. Apply accepts a valid distinct ratio, Undo restores previous applied state, Reset returns to13/21. A native range chooses any applied prefix index, including index0. On applying or restoring a snapshot the range selects the final prefix. Prefix selection itself is display-only and not part of history. Up to32 previous applied ratio snapshots are retained in memory.

| Declared ratio | Reduced target | Terms |
|---|---|---|
| 13/21 | 13/21 | [0,1,1,1,1,1,2] |
| 12/18 | 2/3 | [0,1,2] |
| 0/7 | 0/1 | [0] |
| 21/21 | 1/1 | [1] |
| 7/16 | 7/16 | [0,2,3,2] |
| 1/64 | 1/64 | [0,64] |

The initial example's successive prefixes are0/1,1/1,1/2,2/3,3/5,5/8,13/21. Their absolute errors are13/21,8/21,5/42,1/21,2/105,1/168 and0/1. This is equality with the declared rational after the last term; no approximation beyond the declared value.

## Exact arithmetic

Repeated integer division starts at (p,q); at each step quotient t=floor(a/b) and remainder r=a%b; append t, then replace (a,b) by (b,r). Stop when b=0. This is a finite regular simple continued fraction, including zero and one as single-term expansions. Starting convergent recurrence p[−2]=0,p[−1]=1 and q[−2]=1,q[−1]=0, each numerator and denominator equals t times the previous one plus the one before it. So each row represents an exact rational prefix evaluated in the nested continued fraction form. Display error |p*d−q*n|/(q*d), reduced by integer gcd. Denominator is positive and zero errors normalized to0/1. The final convergent equals the reduced original ratio. Adjacent convergents have determinant magnitude1.

An independent oracle derives quotients by repeated subtraction instead of division, then reconstructs each prefix from its last term by backward BigInt nested fraction evaluation. It compares rational equality via cross multiplication and exact errors, reduced prefix denominators, adjacent determinant and final equality across all bounded ratios.

Each SVG ladder uses normalized xpx=20+280(n/d) and ypx=25+23(index). The dashed target line is at its own rational coordinate. The square marks the selected applied prefix; smaller circles mark other prefix rows. The table contains the exact values independent of graphical display precision.

```mermaid
flowchart TD
 A[Bounded ratio] --> B[Integer division quotient and remainder]
 B --> C[Finite quotient sequence]
 C --> D[Exact prefix recurrence]
 D --> E[Reduced absolute errors]
 E --> F[Actual ladder and selected prefix]
 F --> G[Apply or undo or reset]
```

## Run and verify

Serve site directory over HTTP; runtime has no dependencies. Node24 npm test verifies every bounded ratio via independent subtraction/backward BigInt oracle, exact errors, prefix coprimality, adjacent determinant, plot bounds, final reduction, invalid data and snapshot history. Hosted browser fixture checks actual selected marker coordinates, native range Home/ArrowRight/End, draft isolation, all presets, zero/one, invalid input and undo/reset, eight viewport-motion journeys, strict whole-page overflow, local table scroll, custom404 and no errors. These are intended gates until actual hosted evidence.

## Sources and limits

MIT mathematics Peter Shor [Continued Fraction Notes](https://math.mit.edu/classes/18.095/2024IAP/L5N.pdf), factual regular continued fractions and exact rational prefix concept. All bounded examples independently derived, original source, interface and art. NASA broad independent educational inspiration only, not affiliation or entry. No copied problems, real data, private inputs, storage, external runtime, physical model or audio.

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md). Public source availability does not grant a distribution license.
