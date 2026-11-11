import { HttpException } from '@nestjs/common';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { detectImage, unsafeSvgReason } from './file-type';
import { FileService, FileType } from './file.service';
import { MAX_IMAGE_BYTES } from './upload-limits';

const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(32)]);
const JPG = Buffer.concat([Buffer.from('ffd8ffe000104a464946', 'hex'), Buffer.alloc(32)]);
const GIF = Buffer.concat([Buffer.from('GIF89a'), Buffer.alloc(32)]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(32)]);
const AVIF = Buffer.concat([Buffer.alloc(4), Buffer.from('ftypavif'), Buffer.alloc(32)]);
const svg = (inner = '<rect width="1" height="1"/>', attrs = '') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ${attrs}>${inner}</svg>`);
const file = (buffer: Buffer, originalname = 'x.png') => ({ buffer, originalname, mimetype: 'image/png' });

describe('image type detection (by content)', () => {
  it('knows the raster formats the shop uses', () => {
    expect(detectImage(PNG)?.ext).toBe('png');
    expect(detectImage(JPG)?.ext).toBe('jpg');
    expect(detectImage(GIF)?.ext).toBe('gif');
    expect(detectImage(WEBP)?.ext).toBe('webp');
    expect(detectImage(AVIF)?.ext).toBe('avif');
    expect(detectImage(svg())?.ext).toBe('svg');
    expect(detectImage(Buffer.from('<?xml version="1.0"?>\n<!-- c -->\n<svg xmlns="x"></svg>'))?.ext).toBe('svg');
  });
  it('does not know anything else', () => {
    for (const b of ['<html><script>alert(1)</script></html>', '<?php echo 1; ?>', '#!/bin/sh\nrm -rf /', 'GIF', 'PK\u0003\u0004zipfile-content', '%PDF-1.7 fake content here', '']) expect(detectImage(Buffer.from(b))).toBeNull();
    expect(detectImage(null as any)).toBeNull();
  });
});

describe('SVG safety', () => {
  const bad: [string, Buffer][] = [
    ['script', svg('<script>alert(1)</script>')],
    ['handler', svg('<rect width="1" height="1" onload="alert(1)"/>')],
    ['handler on root', svg('', 'onload="alert(1)"')],
    ['javascript url', svg('<a xlink:href="javascript:alert(1)"><rect width="1" height="1"/></a>')],
    ['foreignObject', svg('<foreignObject><div xmlns="http://www.w3.org/1999/xhtml">x</div></foreignObject>')],
    ['iframe', svg('<iframe src="x"/>')],
    ['external image', svg('<image href="https://evil.example/x.png"/>')],
    ['protocol-relative image', svg('<image xlink:href="//evil.example/x.png"/>')],
    ['html data uri', svg('<image href="data:text/html,<script>alert(1)</script>"/>')],
    ['svg data uri', svg('<image href="data:image/svg+xml;base64,PHN2Zy8+"/>')],
    ['css import', svg('<style>@import url(https://evil.example/x.css);</style>')],
    ['external url()', svg('<rect style="fill:url(https://evil.example/x)"/>')],
    ['entity', Buffer.from('<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]><svg xmlns="x">&x;</svg>')],
    ['animate', svg('<animate attributeName="href" values="javascript:alert(1)"/>')],
  ];
  it.each(bad)('refuses: %s', (_n, b) => expect(unsafeSvgReason(b)).not.toBeNull());
  it('accepts what design tools export (fragments, base64 pictures, styles)', () => {
    expect(unsafeSvgReason(svg('<defs><linearGradient id="g"/></defs><rect fill="url(#g)"/><use xlink:href="#a"/><image href="data:image/png;base64,iVBORw0KGgo="/><style>.a{fill:red}</style>'))).toBeNull();
  });
});

describe('FileService.createFile (images)', () => {
  let dir: string;
  let svc: FileService;
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'ws-upload-')); svc = new FileService(); (svc as any).uploadsPath = dir; });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  const stored = () => (existsSync(join(dir, 'image')) ? readdirSync(join(dir, 'image')) : []);

  it('stores real images under a name and extension taken from the content', () => {
    for (const [buf, ext] of [[PNG, 'png'], [JPG, 'jpg'], [GIF, 'gif'], [WEBP, 'webp'], [AVIF, 'avif']] as [Buffer, string][]) {
      const p = svc.createFile(FileType.IMAGE, file(buf, 'whatever.JPEG'));
      expect(p).toMatch(new RegExp(`^image/[0-9a-f-]{36}\\.${ext}$`));
    }
    expect(stored()).toHaveLength(5);
  });

  it('a script / page / executable renamed to .png (or sent as image/png) is refused and nothing is written', () => {
    for (const [b, n] of [[Buffer.from('<html><script>alert(document.cookie)</script></html>'), 'a.html.png'], [Buffer.from('<?php system($_GET[1]); ?>'), 'shell.php'], [Buffer.from('MZ\u0090\u0000\u0003 fake exe bytes ....'), 'x.exe.jpg'], [Buffer.from('plain text file'), 'a.png']] as [Buffer, string][]) {
      expect(() => svc.createFile(FileType.IMAGE, file(b, n))).toThrow(HttpException);
      try { svc.createFile(FileType.IMAGE, file(b, n)); } catch (e: any) { expect(e.getStatus()).toBe(400); }
    }
    expect(stored()).toHaveLength(0);
  });

  it('the client file name never reaches the disk (no traversal, no double extension)', () => {
    const p = svc.createFile(FileType.IMAGE, file(PNG, '../../../etc/cron.d/x.php'));
    expect(p).toMatch(/^image\/[0-9a-f-]{36}\.png$/);
    expect(stored()).toHaveLength(1);
  });

  it('SVG: refused by default, accepted when the caller allows it and the file is clean', () => {
    expect(() => svc.createFile(FileType.IMAGE, file(svg(), 'icon.svg'))).toThrow(HttpException);
    expect(svc.createFile(FileType.IMAGE, file(svg(), 'icon.svg'), { svg: true })).toMatch(/\.svg$/);
    expect(() => svc.createFile(FileType.IMAGE, file(svg('<script>1</script>'), 'icon.svg'), { svg: true })).toThrow(HttpException);
    expect(stored()).toHaveLength(1);
  });

  it('empty and oversized files are refused with 400 / 413', () => {
    expect(() => svc.createFile(FileType.IMAGE, file(Buffer.alloc(0)))).toThrow(HttpException);
    try { svc.createFile(FileType.IMAGE, file(Buffer.concat([PNG, Buffer.alloc(MAX_IMAGE_BYTES)]))); fail('should throw'); } catch (e: any) { expect(e.getStatus()).toBe(413); }
    try { svc.createFile(FileType.IMAGE, { originalname: 'a.png' }); fail('should throw'); } catch (e: any) { expect(e.getStatus()).toBe(400); }
    expect(stored()).toHaveLength(0);
  });
});
