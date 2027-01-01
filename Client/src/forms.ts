export function readForm<Field extends string>(form: HTMLFormElement, fields: readonly Field[]) {
  const formData = new FormData(form)
  return Object.fromEntries(
    fields.map((field) => [field, String(formData.get(field) ?? '').trim()]),
  ) as Record<Field, string>
}

export function getInput(form: HTMLFormElement, name: string) {
  return form.elements.namedItem(name) as HTMLInputElement
}

/** Returns false if none of the errors belong to a field of this form. */
export function focusFirstError<Field extends string>(
  form: HTMLFormElement,
  fields: readonly Field[],
  errors: Partial<Record<Field, string>>,
) {
  const firstInvalid = fields.find((field) => errors[field])
  if (firstInvalid) getInput(form, firstInvalid).focus()
  return Boolean(firstInvalid)
}
