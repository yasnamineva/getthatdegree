// Message lookup shared by the server and client helpers. Keys are the English
// source strings, so untranslated text falls back to English and adding a
// language never breaks a page. Placeholders use {name}.

export type Messages = Record<string, string>;
export type Vars = Record<string, string | number>;

export function translate(messages: Messages, key: string, vars?: Vars) {
  const template = messages[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}(\.(?!\.))?/g, (_, name: string, stop = "") => {
    const value = name in vars ? String(vars[name]) : `{${name}}`;
    // Bulgarian dates end in "г.": don't double the full stop at the end of a sentence.
    return stop && value.endsWith(".") ? value : value + stop;
  });
}

export type T = (key: string, vars?: Vars) => string;

export const makeT =
  (messages: Messages): T =>
  (key, vars) =>
    translate(messages, key, vars);
