import { createHash } from "node:crypto";
import { inflateSync, inflateRawSync } from "node:zlib";
import { TRPCError } from "@trpc/server";
import sanitizeHtml from "sanitize-html";

/** Structural validation, NOT malware scanning, CDR, or authenticity verification. */
export const UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
const MAX_EXPANDED_BYTES = 40 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 25_000_000;
export const APPROVED_UPLOAD_TYPES = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
  "application/msword": [".doc"],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.ms-powerpoint": [".ppt"],
} as const;
export type ApprovedUploadMime = keyof typeof APPROVED_UPLOAD_TYPES;
const invalid = () => new TRPCError({ code: "BAD_REQUEST", message: "Document format could not be validated. Use a supported, non-encrypted document without active or embedded content." });
function check(condition: unknown): asserts condition { if (!condition) throw invalid(); }

const crcTable = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
export function uploadCrc32(bytes: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function dimensions(width: number, height: number) {
  check(width > 0 && height > 0 && width * height <= MAX_IMAGE_PIXELS);
}
function rejectMarkup(bytes: Buffer) {
  check(!/<(?:!doctype\s+html|html|script|iframe|svg|object)\b/i.test(bytes.toString("latin1")));
}
function png(bytes: Buffer) {
  check(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
  let offset = 8, count = 0, width = 0, height = 0, depth = 0, channels = 0, interlace = 0;
  let metadataExpanded = 0;
  const metadata = (data: Buffer) => {
    const decoded = inflateSync(data, { maxOutputLength: Math.min(1024 * 1024, MAX_EXPANDED_BYTES - metadataExpanded) });
    metadataExpanded += decoded.length; check(metadataExpanded < MAX_EXPANDED_BYTES); rejectMarkup(decoded);
  };
  let dataEnded = false, seenData = false, palette = false;
  const chunks: Buffer[] = [];
  while (offset + 12 <= bytes.length) {
    check(++count <= 4096);
    const size = bytes.readUInt32BE(offset);
    check(size <= bytes.length - offset - 12);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    const data = bytes.subarray(offset + 8, offset + 8 + size);
    check(/^[A-Za-z]{4}$/.test(type) && uploadCrc32(bytes.subarray(offset + 4, offset + 8 + size)) === bytes.readUInt32BE(offset + 8 + size));
    if (count === 1) {
      check(type === "IHDR" && size === 13);
      width = data.readUInt32BE(0); height = data.readUInt32BE(4); depth = data[8];
      dimensions(width, height);
      const validDepths: Record<number, number[]> = { 0: [1, 2, 4, 8, 16], 2: [8, 16], 3: [1, 2, 4, 8], 4: [8, 16], 6: [8, 16] };
      check(validDepths[data[9]]?.includes(depth) && data[10] === 0 && data[11] === 0 && data[12] <= 1);
      channels = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[data[9]];
      interlace = data[12];
    } else if (type === "IHDR") throw invalid();
    else if (type === "PLTE") { check(!seenData && size > 0 && size <= 768 && size % 3 === 0); palette = true; }
    else if (type === "IDAT") { check(!dataEnded && (bytes[25] !== 3 || palette)); seenData = true; chunks.push(data); }
    else if (type === "IEND") {
      check(size === 0 && seenData && offset + 12 === bytes.length);
      // Decode only bounded raster bytes, never allocate according to attacker dimensions.
      const decoded = inflateSync(Buffer.concat(chunks), { maxOutputLength: MAX_EXPANDED_BYTES });
      const passes = interlace ? [[0, 0, 8, 8], [4, 0, 8, 8], [0, 4, 4, 8], [2, 0, 4, 4], [0, 2, 2, 4], [1, 0, 2, 2], [0, 1, 1, 2]] : [[0, 0, 1, 1]];
      let pos = 0;
      for (const [x, y, dx, dy] of passes) {
        const w = Math.max(0, Math.ceil((width - x) / dx)), h = Math.max(0, Math.ceil((height - y) / dy));
        if (!w || !h) continue;
        const stride = Math.ceil(w * channels * depth / 8) + 1;
        for (let row = 0; row < h; row++) { check(pos + stride <= decoded.length && decoded[pos] <= 4); pos += stride; }
      }
      check(pos === decoded.length);
      return;
    } else {
      check(type[0] === type[0].toLowerCase()); // Unknown critical chunks are not safe to interpret.
      if (seenData) dataEnded = true;
      rejectMarkup(data);
      // Text/profile compression is bounded independently; no metadata is executed.
      if (type === "zTXt" || type === "iCCP") {
        const zero = data.indexOf(0); check(zero >= 1 && zero <= 79 && data[zero + 1] === 0);
        metadata(data.subarray(zero + 2));
      }
      if (type === "iTXt") {
        const zero = data.indexOf(0); check(zero >= 1 && zero <= 79 && data[zero + 1] <= 1 && data[zero + 2] === 0);
        const language = data.indexOf(0, zero + 3), translated = data.indexOf(0, language + 1);
        check(language >= 0 && translated >= 0);
        const text = data.subarray(translated + 1);
        if (data[zero + 1]) metadata(text); else rejectMarkup(text);
      }
      check(!["acTL", "fcTL", "fdAT"].includes(type));
    }
    offset += size + 12;
  }
  throw invalid();
}
function jpeg(bytes: Buffer) {
  check(bytes[0] === 255 && bytes[1] === 216);
  let offset = 2, frame = false, scan = false, segments = 0;
  while (offset < bytes.length) {
    check(++segments <= 100000 && bytes[offset++] === 255);
    while (bytes[offset] === 255) offset++;
    const marker = bytes[offset++];
    if (marker === 217) { check(frame && scan && offset === bytes.length); return; }
    check(marker !== undefined && marker !== 0 && marker !== 216 && marker !== 1 && !(marker >= 208 && marker <= 215));
    check(offset + 2 <= bytes.length);
    const size = bytes.readUInt16BE(offset);
    check(size >= 2 && offset + size <= bytes.length);
    if (marker >= 224 || marker === 254) rejectMarkup(bytes.subarray(offset + 2, offset + size));
    if ([192, 193, 194].includes(marker)) {
      check(!frame && size >= 11);
      dimensions(bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3));
      const components = bytes[offset + 7];
      check([1, 3, 4].includes(components) && size === 8 + 3 * components && [8, 12].includes(bytes[offset + 2]));
      frame = true;
    } else if (marker >= 195 && marker <= 207 && ![196, 200, 204].includes(marker)) throw invalid();
    if (marker === 218) {
      check(frame && size >= 6 && size === 6 + 2 * bytes[offset + 2]);
      scan = true; offset += size;
      // Entropy-coded data uses FF00 escaping and restart markers, not an EOI suffix test.
      while (offset < bytes.length) {
        if (bytes[offset] !== 255) { offset++; continue; }
        const next = bytes[offset + 1];
        if (next === 0 || (next >= 208 && next <= 215)) { offset += 2; continue; }
        break;
      }
    } else offset += size;
  }
  throw invalid();
}
const dangerousPdfNames = /\/(?:JavaScript|JS|Launch|EmbeddedFile|EmbeddedFiles|Filespec|RichMedia|OpenAction|AA|SubmitForm|ImportData|GoToR|GoToE|XFA|Encrypt)\b/i;
function checkPdfText(text: string) {
  const decoded = text.replace(/#[0-9a-f]{2}/gi, value => String.fromCharCode(parseInt(value.slice(1), 16)));
  check(!dangerousPdfNames.test(decoded) && !/<(?:script|html|iframe)\b/i.test(decoded));
}
function pdf(bytes: Buffer) {
  const text = bytes.toString("latin1");
  check(/^%PDF-(?:1\.[0-7]|2\.0)(?:\r?\n|\r)/.test(text) && /%%EOF[\t\r\n ]*$/.test(text.slice(-1024)));
  check(/\d+\s+\d+\s+obj\b/.test(text) && /\bendobj\b/.test(text));
  let catalog = /\/Type\s*\/Catalog\b/.test(text);
  checkPdfText(text);
  let expanded = 0, count = 0;
  // Inspect every Flate stream, including compressed object streams. Reject unsupported
  // executable encodings instead of pretending byte signatures are a malware scan.
  const stream = /\bstream\r?\n/g;
  let match: RegExpExecArray | null;
  while ((match = stream.exec(text)) !== null) {
    check(++count <= 4096);
    const object = text.lastIndexOf("obj", match.index);
    check(object >= 0 && match.index! - object <= 65536);
    const dictionary = text.slice(object + 3, match.index).replace(/#[0-9a-f]{2}/gi, value => String.fromCharCode(parseInt(value.slice(1), 16)));
    check(/<<[\s\S]*>>\s*$/.test(dictionary));
    const start = match.index! + match[0].length, end = text.indexOf("endstream", start);
    check(end >= start && expanded < MAX_EXPANDED_BYTES);
    if (/\/Filter\b/.test(dictionary)) {
      if (/\/FlateDecode\b/.test(dictionary)) {
        check(/\/Filter\s*(?:\/FlateDecode\b|\[\s*\/FlateDecode\s*\])/.test(dictionary));
        const output = inflateSync(bytes.subarray(start, end), { maxOutputLength: MAX_EXPANDED_BYTES - expanded });
        expanded += output.length;
        checkPdfText(output.toString("latin1"));
        catalog ||= /\/Type\s*\/Catalog\b/.test(output.toString("latin1"));
      } else check(/\/Filter\s*\/(?:DCTDecode|JPXDecode|CCITTFaxDecode)\b/.test(dictionary));
    }
  }
  check(catalog);
}

type ZipEntry = { name: string; bytes: Buffer };
function inspectOfficeXml(xml: string) {
  // A bounded token walk rejects parser-repaired malformed XML. Quoted values
  // may contain >, but DTD/entity declarations and duplicate attributes may not.
  const stack: string[] = [];
  const token = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<\/?[A-Za-z_][\w.:-]*(?:[^<>"']|"[^"<]*"|'[^'<]*')*>/g;
  let end = 0, roots = 0, tokens = 0;
  let item: RegExpExecArray | null;
  while ((item = token.exec(xml)) !== null) {
    check(++tokens <= 200000);
    check(!xml.slice(end, item.index).includes("<")); end = item.index! + item[0].length;
    const raw = item[0]; if (/^<(?:!|\?)/.test(raw)) continue;
    const name = raw.match(/^<\/?([\w.:-]+)/)![1];
    if (raw.startsWith("</")) { check(/^<\/[\w.:-]+\s*>$/.test(raw) && stack.pop() === name); }
    else {
      if (!stack.length) roots++;
      const attrs = new Set<string>();
      const attributeText = raw.slice(name.length + 1).replace(/\/?\s*>$/, "");
      let cursor = 0;
      const attribute = /\s+([A-Za-z_][\w.:-]*)\s*=\s*(?:"[^"]*"|'[^']*')/g;
      let a: RegExpExecArray | null;
      while ((a = attribute.exec(attributeText)) !== null) {
        check(attrs.size < 256);
        check(!attributeText.slice(cursor, a.index).trim() && !attrs.has(a[1])); attrs.add(a[1]); cursor = a.index! + a[0].length;
      }
      check(!attributeText.slice(cursor).trim());
      if (!/\/\s*>$/.test(raw)) stack.push(name);
      check(stack.length <= 128);
    }
  }
  check(!xml.slice(end).includes("<") && stack.length === 0 && roots === 1);
  let depth = 0, nodes = 0;
  // Reuse the installed XML-capable parser, NOT a browser/DOM. This validates
  // bounded nesting and decoded attribute semantics; it is not Office rendering.
  sanitizeHtml(xml, {
    allowedTags: [], allowedAttributes: {}, nonTextTags: [], parseStyleAttributes: false,
    parser: { xmlMode: true, decodeEntities: true, lowerCaseTags: false, lowerCaseAttributeNames: false },
    onOpenTag: (name, attributes) => {
      check(++depth <= 128 && ++nodes <= 200000);
      const local = name.split(":").pop()!.toLowerCase();
      check(!["script", "object", "oleobject", "altchunk", "attachedtemplate", "externaldata"].includes(local));
      const attrs: Record<string, string> = {};
      for (const [key, value] of Object.entries(attributes)) attrs[key.toLowerCase()] = value;
      const combined = Object.values(attrs).join(" ");
      check(!/(?:macroEnabled|vbaProject|oleObject|attachedTemplate|externalData|altChunk)/i.test(combined));
      if (attrs.targetmode?.toLowerCase() === "external") {
        // Ordinary staff-created hyperlink documents remain legitimate. Remote
        // templates, images, linked workbooks and embedded content do not.
        check(local === "relationship" && attrs.type?.endsWith("/hyperlink"));
        const target = new URL(attrs.target);
        check(["https:", "http:", "mailto:", "tel:"].includes(target.protocol));
      }
    },
    onCloseTag: () => { depth--; check(depth >= 0); },
  });
  check(nodes > 0 && depth === 0);
}
function officeZip(bytes: Buffer, extension: string) {
  // No self-extracting prefixes, archive comments, appended archives, ZIP64 or multi-disk.
  check(bytes.readUInt32LE(0) === 0x04034b50 && bytes.length >= 22);
  const end = bytes.length - 22;
  check(bytes.readUInt32LE(end) === 0x06054b50 && bytes.readUInt16LE(end + 20) === 0);
  check(bytes.readUInt16LE(end + 4) === 0 && bytes.readUInt16LE(end + 6) === 0);
  const count = bytes.readUInt16LE(end + 10), centralSize = bytes.readUInt32LE(end + 12), centralStart = bytes.readUInt32LE(end + 16);
  check(count > 0 && count <= 2048 && count === bytes.readUInt16LE(end + 8) && centralStart + centralSize === end);
  const entries: ZipEntry[] = [], names = new Set<string>();
  let cursor = centralStart, localEnd = 0, expanded = 0;
  for (let i = 0; i < count; i++) {
    check(cursor + 46 <= end && bytes.readUInt32LE(cursor) === 0x02014b50);
    const flags = bytes.readUInt16LE(cursor + 8), method = bytes.readUInt16LE(cursor + 10), crc = bytes.readUInt32LE(cursor + 16);
    const compressed = bytes.readUInt32LE(cursor + 20), size = bytes.readUInt32LE(cursor + 24);
    const nameSize = bytes.readUInt16LE(cursor + 28), extra = bytes.readUInt16LE(cursor + 30), comment = bytes.readUInt16LE(cursor + 32), local = bytes.readUInt32LE(cursor + 42);
    check(!(flags & ~0x080e) && !(flags & 1) && [0, 8].includes(method) && size <= MAX_EXPANDED_BYTES - expanded && cursor + 46 + nameSize + extra + comment <= end);
    const nameBytes = bytes.subarray(cursor + 46, cursor + 46 + nameSize), name = nameBytes.toString("utf8");
    check(name.length > 0 && name.length <= 240 && !/[\\\x00-\x1f\x7f%:]/.test(name) && !name.startsWith("/") && !name.split("/").some(p => p === "." || p === "..") && !names.has(name.toLowerCase()));
    names.add(name.toLowerCase());
    check(local === localEnd && local + 30 <= centralStart && bytes.readUInt32LE(local) === 0x04034b50);
    const localName = bytes.readUInt16LE(local + 26), localExtra = bytes.readUInt16LE(local + 28);
    check(bytes.readUInt16LE(local + 6) === flags && bytes.readUInt16LE(local + 8) === method && localName === nameSize && bytes.subarray(local + 30, local + 30 + nameSize).equals(nameBytes));
    const start = local + 30 + localName + localExtra;
    check(start + compressed <= centralStart);
    const data = method === 8 ? inflateRawSync(bytes.subarray(start, start + compressed), { maxOutputLength: Math.max(1, size) }) : Buffer.from(bytes.subarray(start, start + compressed));
    check(data.length === size && uploadCrc32(data) === crc);
    localEnd = start + compressed;
    if (flags & 8) {
      if (bytes.readUInt32LE(localEnd) === 0x08074b50) localEnd += 4;
      check(localEnd + 12 <= centralStart && bytes.readUInt32LE(localEnd) === crc && bytes.readUInt32LE(localEnd + 4) === compressed && bytes.readUInt32LE(localEnd + 8) === size);
      localEnd += 12;
    } else check(bytes.readUInt32LE(local + 14) === crc && bytes.readUInt32LE(local + 18) === compressed && bytes.readUInt32LE(local + 22) === size);
    expanded += size;
    check(!/(?:vba|activex|embeddings|macrosheets|customui|externallinks|connections|querytables|webextensions)(?:\/|\.|$)/i.test(name));
    check(!/\.(?:exe|dll|com|js|vbs|hta|html|svg)$/i.test(name));
    if (/\.bin$/i.test(name)) check(/^(?:word|xl|ppt)\/printerSettings\/printerSettings\d+\.bin$/.test(name));
    if (/\.(?:xml|rels)$/i.test(name)) {
      check(data.length <= 8 * 1024 * 1024);
      const xml = data.toString("utf8");
      check(!xml.includes("\ufffd") && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(xml) && !/<!\s*(?:DOCTYPE|ENTITY)/i.test(xml));
      inspectOfficeXml(xml);
    }
    entries.push({ name, bytes: data });
    cursor += 46 + nameSize + extra + comment;
  }
  check(cursor === end && localEnd === centralStart);
  const main = ({ ".docx": "word/document.xml", ".xlsx": "xl/workbook.xml", ".pptx": "ppt/presentation.xml" } as Record<string, string>)[extension];
  const types = entries.find(e => e.name === "[Content_Types].xml")?.bytes.toString("utf8") ?? "";
  const relationships = entries.find(e => e.name === "_rels/.rels")?.bytes.toString("utf8") ?? "";
  const mainXml = entries.find(e => e.name === main)?.bytes.toString("utf8") ?? "";
  const root = ({ ".docx": "document", ".xlsx": "workbook", ".pptx": "presentation" } as Record<string, string>)[extension];
  check(main && types.includes(`/${main}`) && relationships.includes("officeDocument") && relationships.includes(main));
  check(new RegExp(`<(?:[A-Za-z_][\\w.-]*:)?${root}\\b`).test(mainXml));
  const contentType = ({ ".docx": "wordprocessingml.document", ".xlsx": "spreadsheetml.sheet", ".pptx": "presentationml.presentation" } as Record<string, string>)[extension];
  check(types.includes(`application/vnd.openxmlformats-officedocument.${contentType}.main+xml`));
}

function legacyOffice(bytes: Buffer, extension: string) {
  // Parse CFB allocation/directory structure to distinguish Word/Excel/PowerPoint.
  check(bytes.subarray(0, 8).equals(Buffer.from("d0cf11e0a1b11ae1", "hex")) && bytes.length >= 512);
  const major = bytes.readUInt16LE(26), shift = bytes.readUInt16LE(30), sector = 2 ** shift;
  check(bytes.readUInt16LE(28) === 0xfffe && ((major === 3 && shift === 9) || (major === 4 && shift === 12)) && bytes.readUInt16LE(32) === 6 && bytes.length % sector === 0);
  const sectors = bytes.length / sector - 1, fatCount = bytes.readUInt32LE(44), FREE = 0xffffffff, END = 0xfffffffe;
  const sectorBytes = (id: number) => { check(id < sectors); return bytes.subarray((id + 1) * sector, (id + 2) * sector); };
  const fatIds: number[] = [];
  for (let i = 0; i < 109; i++) { const id = bytes.readUInt32LE(76 + 4 * i); if (id !== FREE) fatIds.push(id); }
  let difat = bytes.readUInt32LE(68);
  const seenDifat = new Set<number>();
  for (let i = 0; i < bytes.readUInt32LE(72); i++) {
    check(i < sectors && !seenDifat.has(difat)); seenDifat.add(difat);
    const page = sectorBytes(difat);
    for (let j = 0; j < sector / 4 - 1; j++) { const id = page.readUInt32LE(j * 4); if (id !== FREE) fatIds.push(id); }
    difat = page.readUInt32LE(sector - 4);
  }
  check(fatIds.length === fatCount && fatCount > 0 && fatCount <= sectors && new Set(fatIds).size === fatIds.length);
  const fat = Buffer.concat(fatIds.map(sectorBytes));
  const chain = (first: number, table: Buffer, max: number) => {
    const ids: number[] = [], seen = new Set<number>(); let id = first;
    while (id !== END) {
      check(ids.length < max && id * 4 + 4 <= table.length && !seen.has(id));
      seen.add(id); ids.push(id); id = table.readUInt32LE(id * 4);
    }
    return ids;
  };
  const directory = Buffer.concat(chain(bytes.readUInt32LE(48), fat, sectors).map(sectorBytes));
  check(directory.length >= 128 && directory.length <= 1024 * 1024);
  const streams: { name: string; start: number; size: number; root: boolean }[] = [];
  const names = new Set<string>();
  for (let p = 0; p + 128 <= directory.length; p += 128) {
    const kind = directory[p + 66]; if (!kind) continue;
    check([1, 2, 5].includes(kind));
    const length = directory.readUInt16LE(p + 64);
    check(length >= 2 && length <= 64 && length % 2 === 0 && directory.readUInt16LE(p + length - 2) === 0);
    const name = directory.toString("utf16le", p, p + length - 2);
    check(!/(?:VBA|Macros|ObjectPool|Ole10Native|Package|EncryptedPackage|EncryptionInfo)/i.test(name)); names.add(name);
    if (kind === 2 || kind === 5) {
      const size = Number(directory.readBigUInt64LE(p + 120));
      check(Number.isSafeInteger(size) && size <= UPLOAD_MAX_BYTES);
      streams.push({ name, start: directory.readUInt32LE(p + 116), size, root: kind === 5 });
    }
  }
  const roots = streams.filter(s => s.root); check(roots.length === 1 && bytes.readUInt32LE(56) === 4096);
  const miniFatCount = bytes.readUInt32LE(64);
  const miniFatIds = miniFatCount ? chain(bytes.readUInt32LE(60), fat, sectors) : [];
  check(miniFatIds.length === miniFatCount);
  const miniFat = Buffer.concat(miniFatIds.map(sectorBytes));
  const root = roots[0], miniStream = root.size ? Buffer.concat(chain(root.start, fat, sectors).map(sectorBytes)).subarray(0, root.size) : Buffer.alloc(0);
  const main = ({ ".doc": "WordDocument", ".xls": names.has("Workbook") ? "Workbook" : "Book", ".ppt": "PowerPoint Document" } as Record<string, string>)[extension];
  check(names.has(main) && (extension !== ".doc" || names.has("0Table") || names.has("1Table")));
  const used = new Set<number>([...fatIds, ...Array.from(seenDifat), ...chain(bytes.readUInt32LE(48), fat, sectors), ...miniFatIds]);
  const miniUsed = new Set<number>();
  for (const s of streams) {
    if (!s.size) continue;
    const mini = !s.root && s.size < 4096;
    const ids = chain(s.start, mini ? miniFat : fat, mini ? Math.ceil(miniStream.length / 64) : sectors);
    check(ids.length === Math.ceil(s.size / (mini ? 64 : sector)));
    for (const id of ids) { const set = mini ? miniUsed : used; check(!set.has(id)); set.add(id); }
    const data = Buffer.concat(ids.map(id => mini ? miniStream.subarray(id * 64, (id + 1) * 64) : sectorBytes(id))).subarray(0, s.size);
    check(data.length === s.size);
    if (s.name === main) {
      if (extension === ".doc") check(data.length >= 32 && data.readUInt16LE(0) === 0xa5ec && !(data.readUInt16LE(10) & 0x8100));
      if (extension === ".xls") {
        check(data.length >= 8 && [0x0809, 0x0409, 0x0209, 0x0009].includes(data.readUInt16LE(0)));
        let at = 0, records = 0;
        while (at + 4 <= data.length) {
          check(++records <= 100000); const id = data.readUInt16LE(at), length = data.readUInt16LE(at + 2);
          check(at + 4 + length <= data.length && ![0x002f, 0x01ae, 0x01ba, 0x01b8].includes(id));
          // Macro sheets and macro/VBA BOF records are never ordinary worksheets.
          if ([0x0809, 0x0409, 0x0209, 0x0009].includes(id)) check(length >= 4 && ![0x0006, 0x0040].includes(data.readUInt16LE(at + 6)));
          if (id === 0x0085) check(length >= 6 && ![1, 6].includes(data[at + 9]));
          at += 4 + length;
        }
        check(at === data.length);
      }
      if (extension === ".ppt") {
        let records = 0;
        const walk = (start: number, end: number, depth: number) => {
          check(depth <= 64); let at = start;
          while (at < end) {
            check(++records <= 100000 && at + 8 <= end);
            const kind = data.readUInt16LE(at + 2), length = data.readUInt32LE(at + 4), next = at + 8 + length;
            check(next <= end && ![0x03ff, 0x0fc3, 0x1011, 0x2f14].includes(kind));
            if ((data.readUInt16LE(at) & 15) === 15) walk(at + 8, next, depth + 1);
            at = next;
          }
        };
        check(data.length >= 8); walk(0, data.length, 0);
      }
    }
  }
  // Unallocated trailing payloads are not an alternative attachment format.
  for (let id = 0; id < sectors; id++) if (!used.has(id)) {
    check(id * 4 + 4 <= fat.length && fat.readUInt32LE(id * 4) === FREE);
    check(sectorBytes(id).every(byte => byte === 0));
  }
}

export function identifyUploadContent(bytes: Buffer, originalName: string, claimedMime: string, scope: "enrollment" | "staff") {
  check(bytes.length > 0 && bytes.length <= UPLOAD_MAX_BYTES && originalName.length <= 1024);
  const leaf = originalName.normalize("NFKC").split(/[\\/]/).pop() ?? "";
  const extension = leaf.match(/\.[a-zA-Z0-9]+$/)?.[0].toLowerCase() ?? "";
  const allowed = APPROVED_UPLOAD_TYPES[claimedMime as ApprovedUploadMime] as readonly string[] | undefined;
  check(allowed?.includes(extension) && (scope === "staff" || ["application/pdf", "image/png", "image/jpeg"].includes(claimedMime)));
  try {
    if (claimedMime === "application/pdf") pdf(bytes);
    else if (claimedMime === "image/png") png(bytes);
    else if (claimedMime === "image/jpeg") jpeg(bytes);
    else if (extension.endsWith("x")) officeZip(bytes, extension);
    else legacyOffice(bytes, extension);
  } catch { throw invalid(); }
  const base = leaf.slice(0, -extension.length).replace(/[^a-zA-Z0-9 _-]/g, "").replace(/\s+/g, " ").trim().slice(0, 120) || (scope === "staff" ? "parent-document" : "enrollment-document");
  return { fileName: `${base}${extension}`, extension, mimeType: claimedMime as ApprovedUploadMime, sizeBytes: bytes.length, contentHash: createHash("sha256").update(bytes).digest("hex") };
}
