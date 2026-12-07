import { deflateSync, deflateRawSync } from "node:zlib";
import { uploadCrc32 } from "./uploadContentAssurance";

export const syntheticPdf = Buffer.from("%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n");
export function pngChunk(type: string, data: Buffer) {
  const out = Buffer.alloc(data.length + 12); out.writeUInt32BE(data.length); out.write(type, 4, "ascii"); data.copy(out, 8);
  out.writeUInt32BE(uploadCrc32(out.subarray(4, out.length - 4)), out.length - 4); return out;
}
export function syntheticPng(width = 1, height = 1) {
  const header = Buffer.alloc(13); header.writeUInt32BE(width); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 2;
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), pngChunk("IHDR", header), pngChunk("IDAT", deflateSync(Buffer.from([0, 255, 0, 0]))), pngChunk("IEND", Buffer.alloc(0))]);
}
export const syntheticJpeg = Buffer.from([255, 216, 255, 192, 0, 11, 8, 0, 1, 0, 1, 1, 1, 0x11, 0, 255, 218, 0, 8, 1, 1, 0, 0, 63, 0, 0x7f, 255, 217]);
export function syntheticZip(files: Record<string, string | Buffer>, compress = true) {
  const locals: Buffer[] = [], central: Buffer[] = []; let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = typeof content === "string" ? Buffer.from(content) : content, compressed = compress ? deflateRawSync(data) : data, nameBytes = Buffer.from(name), crc = uploadCrc32(data);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50); local.writeUInt16LE(20, 4); local.writeUInt16LE(compress ? 8 : 0, 8); local.writeUInt32LE(crc, 14); local.writeUInt32LE(compressed.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nameBytes.length, 26);
    const record = Buffer.alloc(46); record.writeUInt32LE(0x02014b50); record.writeUInt16LE(20, 4); record.writeUInt16LE(20, 6); record.writeUInt16LE(compress ? 8 : 0, 10); record.writeUInt32LE(crc, 16); record.writeUInt32LE(compressed.length, 20); record.writeUInt32LE(data.length, 24); record.writeUInt16LE(nameBytes.length, 28); record.writeUInt32LE(offset, 42);
    locals.push(local, nameBytes, compressed); central.push(record, nameBytes); offset += local.length + nameBytes.length + compressed.length;
  }
  const directory = Buffer.concat(central), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50); end.writeUInt16LE(Object.keys(files).length, 8); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(directory.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}
export function officeFiles(extension: ".docx" | ".xlsx" | ".pptx"): Record<string, string> {
  const main = { ".docx": "word/document.xml", ".xlsx": "xl/workbook.xml", ".pptx": "ppt/presentation.xml" }[extension];
  const root = { ".docx": "document", ".xlsx": "workbook", ".pptx": "presentation" }[extension];
  const type = { ".docx": "wordprocessingml.document", ".xlsx": "spreadsheetml.sheet", ".pptx": "presentationml.presentation" }[extension];
  return {
    "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/${main}" ContentType="application/vnd.openxmlformats-officedocument.${type}.main+xml"/></Types>`,
    "_rels/.rels": `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="${main}"/></Relationships>`,
    [main]: `<x:${root} xmlns:x="http://schemas.openxmlformats.org/${extension === ".docx" ? "wordprocessingml" : extension === ".xlsx" ? "spreadsheetml" : "presentationml"}/2006/main"><x:body/></x:${root}>`,
  };
}
export function syntheticCfb(extension: ".doc" | ".xls" | ".ppt") {
  const names = extension === ".doc" ? ["WordDocument", "0Table"] : extension === ".xls" ? ["Workbook"] : ["PowerPoint Document"];
  const count = 2 + names.length * 8, bytes = Buffer.alloc((count + 1) * 512);
  Buffer.from("d0cf11e0a1b11ae1", "hex").copy(bytes); bytes.writeUInt16LE(0x3e, 24); bytes.writeUInt16LE(3, 26); bytes.writeUInt16LE(0xfffe, 28); bytes.writeUInt16LE(9, 30); bytes.writeUInt16LE(6, 32); bytes.writeUInt32LE(1, 44); bytes.writeUInt32LE(1, 48); bytes.writeUInt32LE(4096, 56); bytes.writeUInt32LE(0xfffffffe, 60); bytes.writeUInt32LE(0xfffffffe, 68);
  for (let i = 0; i < 109; i++) bytes.writeUInt32LE(i ? 0xffffffff : 0, 76 + i * 4);
  const fat = bytes.subarray(512, 1024); fat.fill(255); fat.writeUInt32LE(0xfffffffd, 0); fat.writeUInt32LE(0xfffffffe, 4);
  function directory(index: number, name: string, kind: number, start: number, size: number) {
    const pos = 1024 + index * 128, value = Buffer.from(`${name}\0`, "utf16le"); value.copy(bytes, pos); bytes.writeUInt16LE(value.length, pos + 64); bytes[pos + 66] = kind; bytes.writeUInt32LE(start, pos + 116); bytes.writeBigUInt64LE(BigInt(size), pos + 120);
  }
  directory(0, "Root Entry", 5, 0xfffffffe, 0);
  names.forEach((name, index) => {
    const start = 2 + index * 8; directory(index + 1, name, 2, start, 4096);
    for (let k = 0; k < 8; k++) fat.writeUInt32LE(k === 7 ? 0xfffffffe : start + k + 1, (start + k) * 4);
    const pos = (start + 1) * 512;
    if (name === "WordDocument") bytes.writeUInt16LE(0xa5ec, pos);
    if (name === "Workbook") { bytes.writeUInt16LE(0x0809, pos); bytes.writeUInt16LE(4, pos + 2); bytes.writeUInt16LE(0x0600, pos + 4); bytes.writeUInt16LE(5, pos + 6); }
    if (name === "PowerPoint Document") bytes.writeUInt16LE(1000, pos + 2);
  });
  return bytes;
}
