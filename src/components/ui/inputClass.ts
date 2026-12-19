/** Shared text-input style; pass the field's error to outline it. */
export const inputClass = (bad?: string) =>
  `w-full rounded-2xl border bg-charcoal px-5 py-4 text-[15px] text-white placeholder:text-mute outline-none transition-[border-color,box-shadow] duration-300 focus:border-crimson-hi focus:shadow-[0_0_0_4px_rgba(181,18,27,0.18)] ${bad ? 'border-error/70' : 'border-line hover:border-line-2'}`
