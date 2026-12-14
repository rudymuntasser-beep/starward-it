// Set only the independently verified public JWK of the existing STARWARD service.
// Do not insert private keys, Google tokens, or a hard-coded user identity.
// A missing public key safely disables the personal greeting; the existing login remains functional.
export const publicJwk = null;
