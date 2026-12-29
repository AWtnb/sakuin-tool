import { AddressHandler } from "./addressHandler";
import { Entry } from "./entry";
import { arrayOfLines, toHalfWidth } from "./utils";

export type AddressSuggestion = {
  index: number;
  original: string;
  formatted: string;
  canApply: boolean;
};

// 記号付きのノンブルや逆順の範囲は自動で書き換えない。
const isPlainAddress = (address: string): boolean =>
  toHalfWidth(address).split(/[,，]/).every((part) => {
    const match = part.trim().match(/^([1-9]\d*)(?:\s*[\u002d\u2010-\u2014\uff0d]\s*([1-9]\d*))?$/);
    if (!match) return false;
    const [, start, end] = match;
    return Number.isSafeInteger(Number(end ?? start)) && (!end || Number(start) < Number(end));
  });

export const findAddressSuggestions = (content: string): AddressSuggestion[] =>
  arrayOfLines(content).flatMap((line, index) => {
    const entry = new Entry(line);
    if (!entry.address) return [];

    const handler = new AddressHandler(entry.address);
    if (!handler.unsorted() && !handler.unHyphened()) return [];

    // 項目名や字下げ、行末の空白は原文のまま残す。
    const start = line.lastIndexOf(entry.address);
    const formatted = line.slice(0, start) + handler.formatAll() + line.slice(start + entry.address.length);
    return [{
      index,
      original: line,
      formatted,
      canApply: formatted !== line && !!entry.name && !entry.name.includes("→") && isPlainAddress(entry.address),
    }];
  });

export const applyAddressCorrections = (content: string, corrections: ReadonlyMap<number, string>): string =>
  arrayOfLines(content).map((line, index) => corrections.get(index) ?? line).join("\n");
