/**
 * Who runs the site, shown on the legal pages. EU and Bulgarian law ask for a name, an address and an
 * email; for a company also its registration number. Fill these in and every legal page shows them.
 * The email is also in the footer and on the error report form.
 */
export const operator: { name: string | null; address: string | null; email: string; phone: string | null; companyNumber: string | null } = {
  name: "Yasna Mineva",
  address: "16 Elin Vrah St, Sofia, Bulgaria",
  email: "support@getthatdegree.com",
  phone: "+359 876 606 960",
  companyNumber: null,
};

/** When the legal texts last changed. Change it together with the texts. */
export const legalUpdated = "2027-01-02";
