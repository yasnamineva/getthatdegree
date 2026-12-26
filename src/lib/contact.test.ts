import { describe, expect, it } from "vitest";
import { emailLinks, MAILTO_MAX } from "./contact";
import { operator } from "./operator";

describe("emailLinks", () => {
  it("fills in our address, the subject and the message", () => {
    const { app, gmail, fits } = emailLinks("Стипендия & такса", " Здравейте,\nимам въпрос? ");
    const mail = new URL(app);
    expect(fits).toBe(true);
    expect(mail.pathname).toBe(operator.email);
    expect(mail.searchParams.get("subject")).toBe("Стипендия & такса");
    expect(mail.searchParams.get("body")).toBe("Здравейте,\nимам въпрос?");
    expect(new URL(gmail).searchParams.get("to")).toBe(operator.email);
    expect(new URL(gmail).searchParams.get("body")).toBe("Здравейте,\nимам въпрос?");
  });

  it("leaves a long message out of the link, so no email app cuts it in the middle", () => {
    const { app, gmail, fits } = emailLinks("Въпрос", "я".repeat(1000));
    expect(fits).toBe(false);
    expect(app.length).toBeLessThanOrEqual(MAILTO_MAX);
    expect(app).not.toContain("body=");
    expect(gmail).not.toContain("body=");
  });
});
