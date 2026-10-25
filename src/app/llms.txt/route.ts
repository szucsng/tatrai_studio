import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = `# ${siteConfig.name} — ${siteConfig.role}

> ${siteConfig.description}

${siteConfig.name} fotós és videós, ${siteConfig.location} területén dolgozik.
Short form videókat, kisfilmeket, brand tartalmakat és fotókat készít
vállalkozásoknak és magánszemélyeknek.

## Fő oldalak

- [Kezdőlap](${siteConfig.url}/): szolgáltatások, kiemelt munkák, gyakori kérdések.
- [Galéria](${siteConfig.url}/galeria): rendezvényekre bontott fotó- és videógaléria.

## Szolgáltatások

- Short form videógyártás
- Kisfilmek és brand videók
- Fotózás és utómunka
- Havi tartalomgyártási együttműködés

## Kapcsolat

- E-mail: ${siteConfig.email}
- Helyszín: ${siteConfig.location}

## Megjegyzés

Az admin felület, a beállítási oldal és az API végpontok nem nyilvánosak.
A galéria eseményoldalai nyilvánosak és indexelhetők.
`;

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
