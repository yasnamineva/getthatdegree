/**
 * Who runs the site, shown on the legal pages. EU and Bulgarian law ask for a name, an address and an
 * email; for a company also its registration number. Fill these in and every legal page shows them.
 * The email is also in the footer and on the error report form.
 */
export const operator: { name: string | null; address: string | null; email: string; companyNumber: string | null } = {
  name: null,
  address: null,
  email: "support@getthatdegree.com",
  companyNumber: null,
};

/** When the legal texts last changed. Change it together with the texts. */
export const legalUpdated = "2026-12-26";
