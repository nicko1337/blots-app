import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { LexiconDoc } from "@atproto/lexicon";

async function readLexiconDocsInDir(basePath: string, joinNsid: (child: string) => string): Promise<LexiconDoc[]> {
  const ents = await readdir(basePath, { withFileTypes: true });
  const proms: Promise<LexiconDoc[]>[] = [ ];
  const dirNames: string[] = [ ];
  const childNames: string[] = [ ];

  for(const entry of ents) {
    const qualName = join(basePath, entry.name);

    if(entry.isDirectory()) {
      if(entry.name.includes(".")) {
        console.warn(`Skipping directory (bad segment): ${ qualName }`);
        continue;
      }

      dirNames.push(entry.name);
    } else {
      if(!entry.name.endsWith(".json")) {
        console.warn(`Skipping file (unknown type): ${ qualName }`);
        continue;
      }

      if(entry.name.indexOf(".") !== entry.name.length - ".json".length) {
        console.warn(`Skipping file (bad segment): ${ qualName }`);
        continue;
      }

      childNames.push(entry.name);
    }
  }

  for(const dn of dirNames) {
    const baseNsid = joinNsid(dn);
    proms.push(readLexiconDocsInDir(join(basePath, dn), c => `${baseNsid}.${c}`));
  }

  for(const cn of childNames) {
    const nsid = joinNsid(cn.substring(0, cn.indexOf(".")));
    proms.push(readLexiconDocByName(join(basePath, cn), nsid).then(d => [ d ]));
  }

  return (await Promise.all(proms)).reduce((prev, curr) => [ ...prev, ...curr ], [ ]);
}

async function readLexiconDocByName(path: string, nsid: string): Promise<LexiconDoc> {
  const json = JSON.parse(await readFile(path, { encoding: "utf-8" }));
  // TODO verify lexicon doc using lib?

  if(
    typeof json !== "object" ||
    json === null ||
    json.lexicon !== 1 ||
    json.id !== nsid
  ) {
    throw new Error(`Bad lexicon document: ${path}`);
  }

  return json as LexiconDoc;
}

export const readLexiconDocsInRootDir = (path: string) => readLexiconDocsInDir(path, c => c);
