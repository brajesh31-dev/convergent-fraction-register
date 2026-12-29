# Exact rational prefix model

Valid integer p,q with 0≤p≤q≤64, q≥1. Quotient sequence via repeated division/remainder until remainder zero. Prefix recurrence numerator n=t*p1+p0, denominator d=t*q1+q0, initialized p0=0,p1=1,q0=1,q1=0. Every prefix is reduced; error reduced |p*d−q*n|/(q*d). Final prefix gives target, including zero/one. Adjacent prefix determinant magnitude1.

Independent oracle quotients via repeated subtraction, then backward nested product with BigInt n,d and exact cross multiplication, verifies every bounded ratio/prefix/error, prefix coprimality and final equality. SVG x20+280n/d, y25+23index. Fixed ruler0..1. Applied selected index display-only; reset to final on transaction. Draft separate, valid distinct Apply, Undo, Reset, cap32.
