/** WHAT: one text field from a submitted form. A missing field or a file upload comes back as an empty string. */
export const form_text = (data: FormData, name: string): string => {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
};
