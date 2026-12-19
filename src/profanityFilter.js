import filter from "leo-profanity";

filter.loadDictionary("en");
filter.add(filter.getDictionary("ru"));

const wordPattern = /[\p{L}\p{M}\p{N}]+/gu;

export const filterProfanity = (text) => {
  if (typeof text !== "string") return text;

  return text.replace(wordPattern, (word) => {
    const normalized = word.normalize("NFC");
    const cleaned = filter.clean(normalized);
    return cleaned === normalized ? word : cleaned;
  });
};
