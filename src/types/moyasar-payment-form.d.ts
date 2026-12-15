// The package ships types its package.json "exports" hide from TypeScript.
declare module 'moyasar-payment-form' {
  const Moyasar: {
    init(config: Record<string, unknown>): void;
    setAmount(newAmount: number): void;
  };
  export default Moyasar;
}
